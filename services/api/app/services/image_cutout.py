from __future__ import annotations

import base64
import re
from collections import deque
from io import BytesIO
from typing import Any

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

HEX_RE = re.compile(r"^#[0-9A-Fa-f]{6}$")


def prepare_reference_jpeg(image_bytes: bytes, max_dim: int = 896) -> tuple[bytes, int, int]:
    """Normalize uploaded image (EXIF rotate, RGB, resize) for fast AI calls."""
    im = Image.open(BytesIO(image_bytes))
    im = ImageOps.exif_transpose(im).convert("RGB")
    orig_w, orig_h = im.size
    if max(orig_w, orig_h) > max_dim:
        im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    buf = BytesIO()
    im.save(buf, format="JPEG", quality=85, optimize=True)
    return buf.getvalue(), orig_w, orig_h


def color_dist(a: tuple[int, int, int], b: tuple[int, int, int]) -> float:
    return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) ** 0.5


def luminance(rgb: tuple[int, int, int]) -> float:
    return 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]


def is_light_garment(item: dict[str, Any]) -> bool:
    color_txt = str(item.get("color") or "").strip().lower()
    light_words = (
        "blanco", "blanca", "marfil", "crema", "hueso", "crudo",
        "white", "ivory", "cream", "beige claro", "off-white",
    )
    if any(w in color_txt for w in light_words):
        return True
    hex_str = str(item.get("color_hex") or "").strip()
    if HEX_RE.match(hex_str):
        try:
            r = int(hex_str[1:3], 16)
            g = int(hex_str[3:5], 16)
            b = int(hex_str[5:7], 16)
            return luminance((r, g, b)) >= 205
        except ValueError:
            return False
    return False


def _sample_border_median_rgb(px: Any, w: int, h: int) -> tuple[int, int, int]:
    """Sample median RGB from top + left + right edges only to avoid bottom floor shadows."""
    samples: list[tuple[int, int, int]] = []
    step_x = max(1, w // 12)
    step_y = max(1, h // 12)
    for x in range(0, w, step_x):
        samples.append(px[x, 0][:3])
    for y in range(0, h, step_y):
        samples.append(px[0, y][:3])
        samples.append(px[w - 1, y][:3])
    if not samples:
        return (255, 255, 255)
    rs = sorted(p[0] for p in samples)
    gs = sorted(p[1] for p in samples)
    bs = sorted(p[2] for p in samples)
    mid = len(samples) // 2
    return (rs[mid], gs[mid], bs[mid])


def remove_studio_backdrop_to_webp_data_url(
    im: Image.Image,
    max_dim: int = 440,
    contrast_backdrop: bool = False,
) -> str:
    """Remove studio backdrop (#FFFFFF or #8C9EB0), shadows & enclosed handle holes, exporting RGBA WebP."""
    work = im.convert("RGB")
    if max(work.size) > max_dim:
        work.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    w, h = work.size
    if w < 12 or h < 12:
        buf = BytesIO()
        work.convert("RGBA").save(buf, format="WEBP", quality=86, method=4)
        return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode("ascii")

    px = work.load()
    bg_rgb = _sample_border_median_rgb(px, w, h)
    bg_is_near_white = (not contrast_backdrop) and min(bg_rgb) > 225
    tol = 32.0 if contrast_backdrop else (26.0 if not bg_is_near_white else 22.0)
    visited = bytearray(w * h)
    q: deque[tuple[int, int]] = deque()

    def is_bg_pixel(rgb: tuple[int, int, int], prev_rgb: tuple[int, int, int] | None = None) -> bool:
        if color_dist(rgb, bg_rgb) <= tol:
            return True
        if bg_is_near_white:
            mn, mx = min(rgb), max(rgb)
            if mn > 236 and (mx - mn) < 12:
                if prev_rgb is None or color_dist(rgb, prev_rgb) < 12.0:
                    return True
        return False

    def push(x: int, y: int) -> None:
        idx = y * w + x
        if visited[idx]:
            return
        if is_bg_pixel(px[x, y]):
            visited[idx] = 1
            q.append((x, y))

    # Pass 1: Outer 4-edge flood-fill against sampled backdrop median
    for x in range(w):
        push(x, 0)
        push(x, h - 1)
    for y in range(h):
        push(0, y)
        push(w - 1, y)

    while q:
        x, y = q.popleft()
        curr_rgb = px[x, y]
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not visited[idx] and is_bg_pixel(px[nx, ny], curr_rgb):
                    visited[idx] = 1
                    q.append((nx, ny))

    # Pass 2 (contrast backdrop): bottom 30% connected flood-fill removing grey floor shadow bands
    if contrast_backdrop:
        bottom_start_y = int(h * 0.70)

        def is_shadow_pixel(rgb: tuple[int, int, int]) -> bool:
            mn, mx = min(rgb), max(rgb)
            return (mx - mn) < 42 and luminance(rgb) < 205 and color_dist(rgb, bg_rgb) <= 58.0

        sq: deque[tuple[int, int]] = deque()
        for y in range(bottom_start_y, h):
            row = y * w
            for x in range(w):
                idx = row + x
                if visited[idx] or not is_shadow_pixel(px[x, y]):
                    continue
                on_border = y == h - 1 or x == 0 or x == w - 1
                touches_bg = False
                if not on_border:
                    if x > 0 and visited[idx - 1]:
                        touches_bg = True
                    elif x + 1 < w and visited[idx + 1]:
                        touches_bg = True
                    elif y > 0 and visited[idx - w]:
                        touches_bg = True
                    elif y + 1 < h and visited[idx + w]:
                        touches_bg = True
                if on_border or touches_bg:
                    visited[idx] = 1
                    sq.append((x, y))

        while sq:
            x, y = sq.popleft()
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= nx < w and bottom_start_y <= ny < h:
                    idx = ny * w + nx
                    if not visited[idx] and is_shadow_pixel(px[nx, ny]):
                        visited[idx] = 1
                        sq.append((nx, ny))

        # Pass 3 (contrast backdrop): interior connected-component hole punch-out
        def is_hole_pixel(rgb: tuple[int, int, int]) -> bool:
            mn, mx = min(rgb), max(rgb)
            return color_dist(rgb, bg_rgb) <= 40.0 and luminance(rgb) < 205 and (mx - mn) < 48

        seen_hole = bytearray(w * h)
        for y in range(1, h - 1):
            row = y * w
            for x in range(1, w - 1):
                start_idx = row + x
                if visited[start_idx] or seen_hole[start_idx] or not is_hole_pixel(px[x, y]):
                    continue
                comp: list[int] = [start_idx]
                seen_hole[start_idx] = 1
                hq: deque[tuple[int, int]] = deque([(x, y)])
                while hq:
                    cx, cy = hq.popleft()
                    for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                        if 0 <= nx < w and 0 <= ny < h:
                            nidx = ny * w + nx
                            if not visited[nidx] and not seen_hole[nidx] and is_hole_pixel(px[nx, ny]):
                                seen_hole[nidx] = 1
                                comp.append(nidx)
                                hq.append((nx, ny))
                if len(comp) >= 12:
                    for cidx in comp:
                        visited[cidx] = 1

    removed = sum(visited)
    total = w * h
    rgba = work.convert("RGBA")

    if 0.04 * total <= removed <= 0.94 * total:
        alpha = Image.new("L", (w, h), 255)
        apx = alpha.load()
        for y in range(h):
            row = y * w
            for x in range(w):
                if visited[row + x]:
                    apx[x, y] = 0
        alpha = alpha.filter(ImageFilter.GaussianBlur(radius=0.7))
        spx = alpha.load()
        rpx = rgba.load()
        for y in range(h):
            for x in range(w):
                v = spx[x, y]
                if v < 36:
                    spx[x, y] = 0
                elif v > 224:
                    spx[x, y] = 255
                elif contrast_backdrop:
                    r, g, b, _ = rpx[x, y]
                    blend = max(0.0, min(1.0, (224 - v) / 188.0))
                    nr = int(round(r + (255 - r) * blend * 0.78))
                    ng = int(round(g + (255 - g) * blend * 0.78))
                    nb = int(round(b + (255 - b) * blend * 0.78))
                    rpx[x, y] = (nr, ng, nb, v)
        rgba.putalpha(alpha)
        bbox = rgba.getbbox()
        if bbox:
            pad = 6
            bbox = (
                max(0, bbox[0] - pad),
                max(0, bbox[1] - pad),
                min(w, bbox[2] + pad),
                min(h, bbox[3] + pad),
            )
            rgba = rgba.crop(bbox)

    buf = BytesIO()
    rgba.save(buf, format="WEBP", quality=86, method=4)
    return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def remove_studio_white_to_webp_data_url(im: Image.Image, max_dim: int = 440) -> str:
    """Backward-compatible wrapper for white/studio backdrop stripping."""
    return remove_studio_backdrop_to_webp_data_url(im, max_dim=max_dim, contrast_backdrop=False)


def _encode_png_data_url(im: Image.Image) -> str:
    buf = BytesIO()
    im.save(buf, format="PNG", optimize=True)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{b64}"


def _enhance_studio_lighting(img: Image.Image) -> Image.Image:
    """Gently balance exposure, color, and sharpness of home photos for cohesive closet hangers."""
    out = ImageOps.autocontrast(img.convert("RGB"), cutoff=1)
    out = ImageEnhance.Brightness(out).enhance(1.03)
    out = ImageEnhance.Color(out).enhance(1.04)
    out = ImageEnhance.Sharpness(out).enhance(1.12)
    return out


def cutout_garment_data_url(crop_img: Image.Image, max_dim: int = 420) -> str:
    """Create a transparent PNG cutout via edge-connected background removal.

    If the photo background is too complex (>90% pixels removed), falls back to a
    clean soft-rounded card crop so the user's real garment never disappears.
    """
    im = _enhance_studio_lighting(crop_img)
    im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    w, h = im.size
    if w < 10 or h < 10:
        return _encode_png_data_url(im.convert("RGBA"))

    px = im.load()
    inset = max(1, min(4, w // 12, h // 12))
    corners = [
        px[inset, inset],
        px[w - 1 - inset, inset],
        px[inset, h - 1 - inset],
        px[w - 1 - inset, h - 1 - inset],
    ]
    bg_avg = tuple(sum(c[i] for c in corners) // 4 for i in range(3))

    tol = 28.0
    visited = bytearray(w * h)
    q: deque[tuple[int, int]] = deque()

    def push(x: int, y: int) -> None:
        idx = y * w + x
        if visited[idx]:
            return
        if color_dist(px[x, y], bg_avg) < tol + 10:
            visited[idx] = 1
            q.append((x, y))

    for x in range(w):
        push(x, 0)
        push(x, h - 1)
    for y in range(h):
        push(0, y)
        push(w - 1, y)

    while q:
        x, y = q.popleft()
        curr = px[x, y]
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if visited[idx]:
                    continue
                nc = px[nx, ny]
                if color_dist(nc, bg_avg) < tol or (
                    color_dist(nc, curr) < 8.5 and color_dist(nc, bg_avg) < tol * 1.6
                ):
                    visited[idx] = 1
                    q.append((nx, ny))

    removed = sum(visited)
    total = w * h
    if removed > total * 0.90 or removed < total * 0.04:
        mask = Image.new("L", (w, h), 0)
        d = ImageDraw.Draw(mask)
        rad = max(12, min(w, h) // 10)
        d.rounded_rectangle([2, 2, w - 3, h - 3], radius=rad, fill=255)
        out = im.convert("RGBA")
        out.putalpha(mask)
        return _encode_png_data_url(out)

    alpha = Image.new("L", (w, h), 255)
    apx = alpha.load()
    for y in range(h):
        row = y * w
        for x in range(w):
            if visited[row + x]:
                apx[x, y] = 0

    alpha = alpha.filter(ImageFilter.GaussianBlur(radius=0.8))
    spx = alpha.load()
    for y in range(h):
        for x in range(w):
            v = spx[x, y]
            if v < 36:
                spx[x, y] = 0
            elif v > 222:
                spx[x, y] = 255

    out = im.convert("RGBA")
    out.putalpha(alpha)
    bbox = out.getbbox()
    if bbox:
        pad = 6
        bbox = (
            max(0, bbox[0] - pad),
            max(0, bbox[1] - pad),
            min(w, bbox[2] + pad),
            min(h, bbox[3] + pad),
        )
        out = out.crop(bbox)
    return _encode_png_data_url(out)
