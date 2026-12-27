from __future__ import annotations

import asyncio
import base64
import json
import re
from collections import deque
from io import BytesIO
from typing import Any

import httpx
from PIL import Image, ImageFilter, ImageOps

from app.config import settings


class AIProviderBusyError(Exception):
    """Raised when an upstream AI provider returns 429/503 after retries."""

    def __init__(
        self,
        message: str = "Los agentes IA están con alta demanda. Reintentando tu turno automáticamente…",
        retry_after_seconds: int = 6,
        provider: str = "ai",
    ) -> None:
        super().__init__(message)
        self.message = message
        self.retry_after_seconds = retry_after_seconds
        self.provider = provider


def _parse_retry_after(raw: str | None, fallback: float) -> float:
    if raw:
        try:
            val = float(raw.strip())
            return max(2.0, min(8.0, val))
        except ValueError:
            pass
    return fallback

VALID_CATEGORIES = {"Tops", "Abrigos", "Inferiores", "Vestidos", "Calzado", "Accesorios"}
VALID_SLOTS = {"outer", "torso", "legs", "dress", "shoes", "bag"}

SLOT_TO_CATEGORY = {
    "outer": "Abrigos",
    "torso": "Tops",
    "legs": "Inferiores",
    "dress": "Vestidos",
    "shoes": "Calzado",
    "bag": "Accesorios",
}

SLOT_TO_SVG_KEY = {
    "outer": "blazer_camel",
    "torso": "top_white",
    "legs": "pants_beige",
    "dress": "dress_black",
    "shoes": "sneakers_white",
    "bag": "bag_shoulder",
}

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


def _color_dist(a: tuple[int, int, int], b: tuple[int, int, int]) -> float:
    return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) ** 0.5


def _is_light_garment(item: dict[str, Any]) -> bool:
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
            luminance = 0.299 * r + 0.587 * g + 0.114 * b
            return luminance >= 205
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


def _luminance(rgb: tuple[int, int, int]) -> float:
    return 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]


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
        if _color_dist(rgb, bg_rgb) <= tol:
            return True
        if bg_is_near_white:
            mn, mx = min(rgb), max(rgb)
            if mn > 236 and (mx - mn) < 12:
                if prev_rgb is None or _color_dist(rgb, prev_rgb) < 12.0:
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
            return (mx - mn) < 42 and _luminance(rgb) < 205 and _color_dist(rgb, bg_rgb) <= 58.0

        sq: deque[tuple[int, int]] = deque()
        # Seed from bottom/side borders in the bottom 30% and pixels adjacent to Pass-1 removed background
        for y in range(bottom_start_y, h):
            row = y * w
            for x in range(w):
                idx = row + x
                if visited[idx]:
                    continue
                if not is_shadow_pixel(px[x, y]):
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
        # Removes enclosed handle loops, strap gaps, and collar openings matching the flat slate-grey backdrop
        def is_hole_pixel(rgb: tuple[int, int, int]) -> bool:
            mn, mx = min(rgb), max(rgb)
            return _color_dist(rgb, bg_rgb) <= 40.0 and _luminance(rgb) < 205 and (mx - mn) < 48

        seen_hole = bytearray(w * h)
        for y in range(1, h - 1):
            row = y * w
            for x in range(1, w - 1):
                start_idx = row + x
                if visited[start_idx] or seen_hole[start_idx]:
                    continue
                if not is_hole_pixel(px[x, y]):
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
                    # Despill semi-transparent fringe pixels towards white so no slate-grey halo remains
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


def _normalize_box(raw_box: Any) -> list[int]:
    if not isinstance(raw_box, (list, tuple)) or len(raw_box) != 4:
        return [150, 150, 850, 850]
    try:
        vals = [max(0, min(1000, int(round(float(v))))) for v in raw_box]
        y1, x1, y2, x2 = vals
        if y2 <= y1:
            y1, y2 = 150, 850
        if x2 <= x1:
            x1, x2 = 150, 850
        return [y1, x1, y2, x2]
    except (TypeError, ValueError):
        return [150, 150, 850, 850]


def _merge_boxes(a: list[int], b: list[int]) -> list[int]:
    return [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])]


def _normalize_items(raw_items: Any, mode: str, preferred_slot: str) -> list[dict[str, Any]]:
    if not isinstance(raw_items, list):
        return []

    by_slot: dict[str, dict[str, Any]] = {}
    for raw in raw_items:
        if not isinstance(raw, dict):
            continue
        slot = str(raw.get("slot") or "").strip().lower()
        if slot not in VALID_SLOTS:
            slot = preferred_slot if preferred_slot in VALID_SLOTS else "torso"
        if mode == "single" and preferred_slot in VALID_SLOTS:
            slot = preferred_slot

        category = str(raw.get("category") or "").strip()
        if category not in VALID_CATEGORIES:
            category = SLOT_TO_CATEGORY[slot]

        color_hex = str(raw.get("color_hex") or "#C9BFAF").strip()
        if not HEX_RE.match(color_hex):
            color_hex = "#C9BFAF"

        try:
            warmth = max(1, min(5, int(raw.get("warmth_level") or 2)))
        except (TypeError, ValueError):
            warmth = 2

        tags_raw = raw.get("style_tags")
        style_tags = (
            [str(t).strip() for t in tags_raw if str(t).strip()][:3]
            if isinstance(tags_raw, list)
            else ["Casual Chic"]
        )
        if not style_tags:
            style_tags = ["Casual Chic"]

        box = _normalize_box(raw.get("box_2d"))
        item = {
            "name": str(raw.get("name") or f"{SLOT_TO_CATEGORY[slot]}").strip()[:48],
            "category": category,
            "slot": slot,
            "color": str(raw.get("color") or "Neutro").strip()[:28],
            "color_hex": color_hex,
            "svg_key": SLOT_TO_SVG_KEY[slot],
            "confidence": 0.94,
            "warmth_level": warmth,
            "style_tags": style_tags,
            "visual_description": str(raw.get("visual_description") or raw.get("name") or "garment").strip(),
            "box_2d": box,
        }

        if slot == "shoes" and slot in by_slot:
            # Merge left/right shoe detections into a single pair
            by_slot[slot]["box_2d"] = _merge_boxes(by_slot[slot]["box_2d"], box)
            continue
        if slot not in by_slot:
            by_slot[slot] = item

        if mode == "single":
            break

    order = ["outer", "dress", "torso", "legs", "shoes", "bag"]
    ordered = [by_slot[s] for s in order if s in by_slot]
    return ordered[:5]


async def detect_garments_gemini(
    ref_jpeg: bytes,
    mode: str = "outfit",
    preferred_slot: str = "torso",
) -> tuple[str, list[dict[str, Any]]]:
    """Detect wearable garments and rich English descriptions via Gemini Vision."""
    b64 = base64.b64encode(ref_jpeg).decode("ascii")
    if mode == "single":
        task = (
            f"Identify ONLY the single main garment or accessory in this photo (expected slot hint: {preferred_slot}). "
            "Return JSON object with key 'items' containing exactly 1 object."
        )
    else:
        task = (
            "Identify up to 5 distinct main wearable pieces in this photo (skip skin, hair, jewelry, sunglasses, and background). "
            "Include outer/jacket/blazer if worn, torso/top OR dress, legs/pants/skirt, shoes (ONE single entry for the pair), and bag/purse if clearly visible. "
            "Return JSON object with key 'items'."
        )

    prompt = (
        f"{task}\n"
        "Respond ONLY with valid JSON matching this exact shape:\n"
        '{"detected_style": "Casual Chic|Oficina|Minimalista|Noche", "items": [{'
        '"name": "short editorial Spanish name 2-4 words", '
        '"category": "Tops|Abrigos|Inferiores|Vestidos|Calzado|Accesorios", '
        '"slot": "outer|torso|legs|dress|shoes|bag", '
        '"color": "Spanish color name", '
        '"color_hex": "#RRGGBB", '
        '"warmth_level": 1-5, '
        '"style_tags": ["Casual Chic"], '
        '"visual_description": "precise English description of ONLY this garment: exact shade, fabric texture, cut, neckline, buttons/zippers/ties, sleeve length, stripes/pattern/prints", '
        '"box_2d": [ymin, xmin, ymax, xmax]}]}\n'
        "box_2d coordinates must be integers from 0 to 1000."
    )

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.gemini_vision_model}:generateContent"
    )
    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt},
                    {"inlineData": {"mimeType": "image/jpeg", "data": b64}},
                ]
            }
        ],
        "generationConfig": {"responseMimeType": "application/json"},
    }

    async with httpx.AsyncClient(timeout=25.0) as client:
        data: dict[str, Any] = {}
        backoffs = (2.0, 4.0)
        for attempt in range(3):
            resp = await client.post(
                url,
                headers={"x-goog-api-key": settings.gemini_api_key, "Content-Type": "application/json"},
                json=payload,
            )
            if resp.status_code in (429, 503):
                if attempt < 2:
                    wait_s = _parse_retry_after(resp.headers.get("retry-after"), backoffs[attempt])
                    await asyncio.sleep(wait_s)
                    continue
                retry_s = int(round(_parse_retry_after(resp.headers.get("retry-after"), 6.0)))
                raise AIProviderBusyError(retry_after_seconds=retry_s, provider="gemini")
            resp.raise_for_status()
            data = resp.json()
            break

    text = (
        data.get("candidates", [{}])[0]
        .get("content", {})
        .get("parts", [{}])[0]
        .get("text", "{}")
    )
    parsed = json.loads(text)
    style = str(parsed.get("detected_style") or "Casual Chic")
    if style not in {"Casual Chic", "Oficina", "Minimalista", "Noche"}:
        style = "Casual Chic"
    items = _normalize_items(parsed.get("items"), mode=mode, preferred_slot=preferred_slot)
    return style, items


def _build_tryoff_prompt(item: dict[str, Any]) -> str:
    desc = item.get("visual_description") or item.get("name") or "clothing item"
    slot = item.get("slot") or "torso"
    if slot == "shoes":
        framing = "pair of shoes neatly placed side by side at a slight three-quarter studio angle"
    elif slot == "bag":
        framing = "handbag standing upright cleanly centered facing forward"
    else:
        framing = "clean front-facing e-commerce flat-lay product photograph centered with full silhouette visible"

    if _is_light_garment(item):
        bg_clause = (
            "a completely flat uniform solid cool slate-grey #8C9EB0 studio background "
            "floating cleanly centered in mid-air with NO floor, NO table, NO surface, NO drop shadow, "
            "NO cast shadow, NO horizon line, and the exact same flat #8C9EB0 color visible inside handles, "
            "straps, collars, and gaps"
        )
    else:
        bg_clause = (
            "a completely pure solid #FFFFFF white background floating cleanly centered in mid-air "
            "with NO floor, NO table, NO surface, NO drop shadow, NO cast shadow, NO horizon line, "
            "and pure #FFFFFF visible inside handles, straps, collars, and gaps"
        )

    return (
        f"Extract ONLY the {desc} from the reference photo. "
        f"Render it as a {framing} on {bg_clause}. "
        "No person, no body, no skin, no arms, no hands, no legs, no head, no mannequin, no hanger, "
        "no other garments, no text, no watermark. Soft even studio lighting, preserve exact fabric color, texture, cut, and details."
    )


async def extract_garment_flux2_tryoff(
    ref_jpeg: bytes,
    item: dict[str, Any],
    client: httpx.AsyncClient,
) -> str | None:
    """Run Cloudflare FLUX.2 Klein 4B Image-to-Image Try-Off and strip white background."""
    if not settings.cf_account_id or not settings.cf_api_token:
        return None

    url = (
        f"https://api.cloudflare.com/client/v4/accounts/"
        f"{settings.cf_account_id}/ai/run/{settings.cf_tryoff_model}"
    )
    prompt = _build_tryoff_prompt(item)

    try:
        resp = None
        for attempt in range(2):
            resp = await client.post(
                url,
                headers={"Authorization": f"Bearer {settings.cf_api_token}"},
                data={"prompt": prompt, "width": "512", "height": "512"},
                files={"input_image_0": ("ref.jpg", ref_jpeg, "image/jpeg")},
            )
            if resp.status_code in (429, 503) and attempt == 0:
                await asyncio.sleep(2.2)
                continue
            break
        if resp is None or resp.status_code != 200:
            return None
        ctype = resp.headers.get("content-type", "")
        if "json" in ctype:
            img_b64 = resp.json().get("result", {}).get("image")
            if not img_b64:
                return None
            raw_out = base64.b64decode(img_b64)
        else:
            raw_out = resp.content
        im = Image.open(BytesIO(raw_out))
        return remove_studio_backdrop_to_webp_data_url(
            im,
            max_dim=440,
            contrast_backdrop=_is_light_garment(item),
        )
    except Exception:
        return None
