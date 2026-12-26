"""Build crisp transparent PNG layers and 1 standard editorial base avatar for me Fly.

Outputs:
  - apps/mobile/assets/brand/logo-me-fly-clean.png
  - apps/mobile/assets/fashion/layers/{garment}.png (10 tight-cropped cutouts)
  - apps/mobile/assets/fashion/layers/avatar_base.png (clean 3:4 standard base avatar)
  - scratch/avatar_hybrid_preview.jpg (2x2 verification sheet)
"""

from __future__ import annotations

from collections import deque
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(r"f:\Angelo Archivos\myfly")
BRAND_DIR = ROOT / "apps" / "mobile" / "assets" / "brand"
FASHION_DIR = ROOT / "apps" / "mobile" / "assets" / "fashion"
LAYERS_DIR = FASHION_DIR / "layers"
SCRATCH_DIR = Path(r"C:\Users\angel\.gemini\antigravity\brain\d4004d4e-d65a-4bf7-b56e-96ef6247d8ce\scratch")

LAYERS_DIR.mkdir(parents=True, exist_ok=True)
SCRATCH_DIR.mkdir(parents=True, exist_ok=True)

# Calibrated anatomical anchors (fractions of 3:4 avatar stage; mirrored in frontend & FastAPI)
CALIBRATED_ANCHORS = {
    "sneakers_white": {"left": 0.372, "top": 0.838, "width": 0.256, "height": 0.112, "z": 15},
    "loafers_cream":  {"left": 0.372, "top": 0.838, "width": 0.256, "height": 0.112, "z": 15},
    "pants_beige":    {"left": 0.334, "top": 0.374, "width": 0.332, "height": 0.526, "z": 25},
    "jeans_light":    {"left": 0.340, "top": 0.374, "width": 0.320, "height": 0.520, "z": 25},
    "skirt_pleated":  {"left": 0.328, "top": 0.376, "width": 0.344, "height": 0.342, "z": 25},
    "top_white":      {"left": 0.376, "top": 0.222, "width": 0.248, "height": 0.190, "z": 35},
    "knit_stripe":    {"left": 0.292, "top": 0.214, "width": 0.422, "height": 0.242, "z": 35},
    "dress_black":    {"left": 0.302, "top": 0.212, "width": 0.396, "height": 0.428, "z": 38},
    "blazer_camel":   {"left": 0.284, "top": 0.208, "width": 0.432, "height": 0.312, "z": 45},
    "bag_shoulder":   {"left": 0.515, "top": 0.248, "width": 0.162, "height": 0.226, "z": 55},
}


# ---------------------------------------------------------------------------
# 1. Transparent me Fly Logo
# ---------------------------------------------------------------------------
def build_clean_logo() -> None:
    src = Image.open(BRAND_DIR / "logo-me-fly.jpg").convert("RGB")
    w, h = src.size
    px = src.load()
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    opx = out.load()

    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            if lum >= 238:
                opx[x, y] = (24, 24, 26, 0)
            elif lum <= 90:
                opx[x, y] = (24, 24, 26, 255)
            else:
                alpha = int(round(255 * (238 - lum) / (238 - 90)))
                opx[x, y] = (24, 24, 26, max(0, min(255, alpha)))

    bbox = out.getbbox()
    if bbox:
        pad = 12
        bbox = (
            max(0, bbox[0] - pad),
            max(0, bbox[1] - pad),
            min(w, bbox[2] + pad),
            min(h, bbox[3] + pad),
        )
        out = out.crop(bbox)
    out.save(BRAND_DIR / "logo-me-fly-clean.png")
    print("Saved logo-me-fly-clean.png", out.size)


# ---------------------------------------------------------------------------
# 2. Edge-connected background removal for studio garment photos
# ---------------------------------------------------------------------------
def _color_dist(a: tuple[int, int, int], b: tuple[int, int, int]) -> float:
    return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) ** 0.5


def remove_studio_bg(
    src_path: Path,
    out_path: Path,
    bg_tol: float = 24.0,
    step_tol: float = 9.0,
    max_dim: int = 560,
    remove_shadow: bool = True,
    texture_guard: int | None = None,
) -> Image.Image:
    im = Image.open(src_path).convert("RGB")
    im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    w, h = im.size
    px = im.load()

    tex = None
    if texture_guard is not None:
        gpx = im.convert("L").load()
        tex = bytearray(w * h)
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                vals = [gpx[x + dx, y + dy] for dy in (-1, 0, 1) for dx in (-1, 0, 1)]
                tex[y * w + x] = max(vals) - min(vals)

    corners = [px[4, 4], px[w - 5, 4], px[4, h - 5], px[w - 5, h - 5]]
    bg_avg = tuple(sum(c[i] for c in corners) // 4 for i in range(3))

    visited = bytearray(w * h)
    q: deque[tuple[int, int]] = deque()

    def push_if_bg(x: int, y: int) -> None:
        idx = y * w + x
        if visited[idx]:
            return
        if texture_guard is not None:
            visited[idx] = 1
            q.append((x, y))
            return
        c = px[x, y]
        sat = max(c) - min(c)
        if _color_dist(c, bg_avg) < bg_tol + 12 or (min(c) > 205 and sat < 18):
            visited[idx] = 1
            q.append((x, y))

    for x in range(w):
        push_if_bg(x, 0)
        push_if_bg(x, h - 1)
    for y in range(h):
        push_if_bg(0, y)
        push_if_bg(w - 1, y)

    while q:
        x, y = q.popleft()
        curr = px[x, y]
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if visited[idx]:
                    continue
                nc = px[nx, ny]
                dist_local = _color_dist(nc, curr)
                if tex is not None:
                    sat = max(nc) - min(nc)
                    if tex[idx] <= texture_guard and dist_local <= step_tol and min(nc) >= 205 and sat <= 24:
                        visited[idx] = 1
                        q.append((nx, ny))
                    continue
                dist_global = _color_dist(nc, bg_avg)
                is_warm_neutral = (nc[0] >= nc[2] - 2) and (max(nc) - min(nc) < 22)
                if dist_global < bg_tol:
                    visited[idx] = 1
                    q.append((nx, ny))
                elif remove_shadow and is_warm_neutral and dist_local < step_tol and dist_global < bg_tol * 2.1 and min(nc) > 188:
                    visited[idx] = 1
                    q.append((nx, ny))

    alpha_mask = Image.new("L", (w, h), 255)
    apx = alpha_mask.load()
    for y in range(h):
        row = y * w
        for x in range(w):
            if visited[row + x]:
                apx[x, y] = 0

    # Clear enclosed white studio gaps (e.g. inside bag shoulder handle loop)
    if out_path.name == "bag_shoulder.png":
        mpx = alpha_mask.load()
        for y in range(h):
            for x in range(w):
                if mpx[x, y] == 255 and y < int(h * 0.56):
                    c = px[x, y]
                    if _color_dist(c, bg_avg) < 22.0 and (max(c) - min(c)) < 16:
                        mpx[x, y] = 0

    alpha_soft = alpha_mask.filter(ImageFilter.GaussianBlur(radius=0.8))
    spx = alpha_soft.load()
    for y in range(h):
        for x in range(w):
            v = spx[x, y]
            if v < 35:
                spx[x, y] = 0
            elif v > 225:
                spx[x, y] = 255

    out = im.convert("RGBA")
    out.putalpha(alpha_soft)

    # For tight centering, compute bbox ignoring very faint outer drop-shadow fringe
    bbox = out.getbbox()
    if out_path.name == "knit_stripe.png":
        # Ignore ultra-soft ambient shadow on left/bottom so knit garment centers on torso
        tight_a = alpha_soft.point(lambda v: 255 if v > 180 else 0)
        # Also trim sparse shadow pixels below/left by checking luminance < 228 inside knit
        r_mask = Image.new("L", (w, h), 0)
        rmpx = r_mask.load()
        tpx = tight_a.load()
        for y in range(h):
            for x in range(w):
                if tpx[x, y] == 255:
                    c = px[x, y]
                    lum = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
                    if lum < 236 or (x > int(w * 0.16) and y < int(h * 0.88)):
                        rmpx[x, y] = 255
        tb = r_mask.getbbox()
        if tb:
            bbox = tb
    if bbox:
        pad = 6
        bbox = (
            max(0, bbox[0] - pad),
            max(0, bbox[1] - pad),
            min(w, bbox[2] + pad),
            min(h, bbox[3] + pad),
        )
        out = out.crop(bbox)

    out.save(out_path)
    print(f"Saved {out_path.name}: {out.size}")
    return out


# ---------------------------------------------------------------------------
# 3. Smooth Cylindrical Gradient Helpers for Clean Editorial Base Avatar
# ---------------------------------------------------------------------------
def _lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def _lerp_rgb(c1: tuple[int, int, int], c2: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    t = max(0.0, min(1.0, t))
    return (
        int(round(_lerp(c1[0], c2[0], t))),
        int(round(_lerp(c1[1], c2[1], t))),
        int(round(_lerp(c1[2], c2[2], t))),
    )


def _eval_curve(pts: list[tuple[float, float]], y: float) -> float:
    """Smooth piecewise-linear + gentle cosine easing curve through control points."""
    if y <= pts[0][0]:
        return pts[0][1]
    if y >= pts[-1][0]:
        return pts[-1][1]
    for i in range(len(pts) - 1):
        y0, v0 = pts[i]
        y1, v1 = pts[i + 1]
        if y0 <= y <= y1:
            t = (y - y0) / max(1e-6, (y1 - y0))
            te = 0.5 - 0.5 * __import__("math").cos(__import__("math").pi * t)
            return v0 + (v1 - v0) * te
    return pts[-1][1]


def _sample_profile(px, y: int, x0: int, x1: int, mirror: bool = False) -> list[tuple[int, int, int]]:
    prof = [px[x, y] for x in range(x0, x1 + 1)]
    return list(reversed(prof)) if mirror else prof


def _resample_color(profile: list[tuple[int, int, int]], t: float) -> tuple[int, int, int]:
    t = max(0.0, min(1.0, t))
    pos = t * (len(profile) - 1)
    i = int(pos)
    j = min(len(profile) - 1, i + 1)
    return _lerp_rgb(profile[i], profile[j], pos - i)


def _average_profiles(px, ys: list[int], x0: int, x1: int, mirror: bool = False) -> list[tuple[int, int, int]]:
    profiles = [_sample_profile(px, y, x0, x1, mirror=mirror) for y in ys]
    n = len(profiles[0])
    return [
        (
            sum(p[i][0] for p in profiles) // len(profiles),
            sum(p[i][1] for p in profiles) // len(profiles),
            sum(p[i][2] for p in profiles) // len(profiles),
        )
        for i in range(n)
    ]


def _paint_shaded_span(
    canvas_rgba: Image.Image,
    y_start: int,
    y_end: int,
    left_pts: list[tuple[float, float]],
    right_pts: list[tuple[float, float]],
    top_profile: list[tuple[int, int, int]],
    bot_profile: list[tuple[int, int, int]],
    ink_rgba: tuple[int, int, int, int] = (128, 86, 62, 165),
    shade_gamma: float = 1.0,
) -> None:
    """Paint a silky anti-aliased limb segment using REAL sampled skin gradients."""
    w, h = canvas_rgba.size
    # Build RGBA overlay at 2x scale horizontally for silky edge AA
    px = canvas_rgba.load()
    span_h = max(1, y_end - y_start)
    for y in range(y_start, y_end + 1):
        ty = (y - y_start) / span_h
        lx = _eval_curve(left_pts, y)
        rx = _eval_curve(right_pts, y)
        if rx - lx < 2:
            continue
        x0 = max(0, int(lx) - 2)
        x1 = min(w - 1, int(rx) + 2)
        for x in range(x0, x1 + 1):
            # Coverage alpha for smooth anti-aliased edge (1.3px transition)
            cov_l = max(0.0, min(1.0, (x - lx + 0.65) / 1.3))
            cov_r = max(0.0, min(1.0, (rx - x + 0.65) / 1.3))
            cov = min(cov_l, cov_r)
            if cov <= 0.0:
                continue
            tx = max(0.0, min(1.0, (x - lx) / (rx - lx)))
            c_top = _resample_color(top_profile, tx)
            c_bot = _resample_color(bot_profile, tx)
            col = _lerp_rgb(c_top, c_bot, ty ** shade_gamma)
            # Subtle edge line ink at the very outer border (matches editorial illustration)
            edge_dist = min(x - lx, rx - x)
            if 0.0 <= edge_dist <= 1.25:
                ink_t = (1.0 - edge_dist / 1.25) * (ink_rgba[3] / 255.0) * 0.72
                col = _lerp_rgb(col, ink_rgba[:3], ink_t)
            dst = px[x, y]
            px[x, y] = (
                int(round(_lerp(dst[0], col[0], cov))),
                int(round(_lerp(dst[1], col[1], cov))),
                int(round(_lerp(dst[2], col[2], cov))),
                255,
            )


def build_clean_avatar_base() -> Image.Image:
    """Create 1 clean, editorial, symmetrical base avatar from avatar-noche.jpg.

    Preserves her real face, chestnut hair, neck, collarbone, both real bare arms/hands
    (mirroring the clean left arm to remove the clutch), and real knees/calves while
    reconstructing shoulders, upper thighs, and ankles with REAL resampled skin gradients
    plus a soft shaded warm-sand neutral bodysuit.
    """
    src = Image.open(FASHION_DIR / "avatar-noche.jpg").convert("RGB")
    w, h = src.size  # 864 x 1152
    orig_px = src.load()
    bg = (242, 238, 229)

    # Sample REAL skin gradient profiles from clean bare areas before modifying canvas
    left_arm_prof = _average_profiles(orig_px, [386, 392, 398, 404], 319, 349, mirror=False)
    right_arm_prof = list(reversed(left_arm_prof))
    left_thigh_prof = _average_profiles(orig_px, [718, 722, 726], 360, 419, mirror=False)
    right_thigh_prof = _average_profiles(orig_px, [718, 722, 726], 444, 501, mirror=False)
    left_calf_prof = _average_profiles(orig_px, [898, 906, 914], 376, 413, mirror=False)
    right_calf_prof = _average_profiles(orig_px, [898, 906, 914], 450, 487, mirror=False)

    # Soft shoulder highlight profile anchored to collarbone warmth
    collar_center = orig_px[432, 250]
    shoulder_top_l = [_lerp_rgb(left_arm_prof[0], collar_center, min(1.0, i / 12.0)) for i in range(28)] + [
        _lerp_rgb(collar_center, left_arm_prof[-1], i / 10.0) for i in range(1, 11)
    ]
    shoulder_top_r = list(reversed(shoulder_top_l))

    canvas = src.copy().convert("RGBA")
    cpx = canvas.load()

    # Step A: Mirror clean left arm+hand (x=290..356, y=378..680) onto right side to erase clutch
    # Copy ONLY skin pixels (never black skirt fabric inside the crop box!)
    arm_crop = src.crop((290, 378, 356, 680)).transpose(Image.Transpose.FLIP_LEFT_RIGHT).convert("RGBA")
    arm_w, arm_h = arm_crop.size
    arm_mask = Image.new("L", (arm_w, arm_h), 0)
    ampx = arm_mask.load()
    apx = arm_crop.load()
    for y in range(arm_h):
        for x in range(arm_w):
            r, g, b, _ = apx[x, y]
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            is_skin = lum > 105 and (r > g > b) and (r - b) > 18
            if is_skin:
                top_fade = min(1.0, y / 14.0)
                ampx[x, y] = int(round(255 * top_fade))
    arm_mask = arm_mask.filter(ImageFilter.GaussianBlur(radius=0.8))

    # Erase EVERYTHING in the torso/skirt/clutch/sleeve zone back to pure cream bg
    # except her real bare left lower arm/hand (skin pixels only) and chestnut hair/neck above y=258
    for y in range(240, 720):
        for x in range(260, 616):
            r, g, b = orig_px[x, y]
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            # Keep clean neck/chin above y=256 inside center
            if y < 256 and 386 <= x <= 478:
                continue
            # Keep chestnut hair tips smoothly above y=262 (avoid flat cutoff!)
            if y < 262 and (r - b) > 16 and lum > 35 and lum < 175 and (335 <= x <= 529):
                continue
            # Keep clean bare left lower arm/hand (strict skin check so zero skirt pixels leak!)
            is_left_skin = y >= 378 and x < 355 and lum > 105 and (r > g > b) and (r - b) > 18
            if is_left_skin:
                continue
            cpx[x, y] = (*bg, 255)

    # Clear black ankle boots completely (y = 918..1090)
    for y in range(918, 1090):
        for x in range(310, 540):
            cpx[x, y] = (*bg, 255)

    # Paste clean mirrored right arm+hand (zero black skirt fabric!)
    canvas.paste(arm_crop, (864 - 356, 378), arm_mask)

    # Step B: Reconstruct soft upper thighs with REAL sampled thigh skin gradients (y=568..728)
    _paint_shaded_span(
        canvas,
        568,
        724,
        [(568, 355), (620, 354), (675, 356), (724, 360)],
        [(568, 428), (620, 426), (675, 423), (724, 419)],
        left_thigh_prof,
        left_thigh_prof,
    )
    _paint_shaded_span(
        canvas,
        568,
        724,
        [(568, 436), (620, 438), (675, 441), (724, 444)],
        [(568, 509), (620, 510), (675, 507), (724, 501)],
        right_thigh_prof,
        right_thigh_prof,
    )

    # Step C: Reconstruct upper shoulders & upper arms connecting neck/collarbone to bare arms (y=254..388)
    _paint_shaded_span(
        canvas,
        258,
        388,
        [(258, 386), (268, 344), (290, 326), (336, 320), (388, 319)],
        [(258, 412), (275, 396), (315, 372), (355, 358), (388, 349)],
        shoulder_top_l,
        left_arm_prof,
        shade_gamma=0.85,
    )
    _paint_shaded_span(
        canvas,
        258,
        388,
        [(258, 452), (275, 468), (315, 492), (355, 506), (388, 515)],
        [(258, 478), (268, 520), (290, 538), (336, 544), (388, 545)],
        shoulder_top_r,
        right_arm_prof,
        shade_gamma=0.85,
    )

    # Reconstruct smooth upper chest / trapezius bridge from collarbone down to bodysuit neckline
    chest_prof = _average_profiles(orig_px, [246, 250, 254], 396, 468, mirror=False)
    _paint_shaded_span(
        canvas,
        252,
        312,
        [(252, 395), (264, 378), (288, 370), (312, 370)],
        [(252, 469), (264, 486), (288, 494), (312, 494)],
        chest_prof,
        chest_prof,
        ink_rgba=(138, 96, 72, 100),
    )

    # Step D: Paint slender tapered ankles using REAL sampled calf gradients (y=904..1040)
    _paint_shaded_span(
        canvas,
        904,
        1040,
        [(904, 376), (945, 381), (990, 384), (1024, 381), (1040, 379)],
        [(904, 413), (945, 412), (990, 411), (1024, 414), (1040, 416)],
        left_calf_prof,
        left_calf_prof,
    )
    _paint_shaded_span(
        canvas,
        904,
        1040,
        [(904, 450), (945, 451), (990, 452), (1024, 449), (1040, 447)],
        [(904, 487), (945, 482), (990, 479), (1024, 482), (1040, 484)],
        right_calf_prof,
        right_calf_prof,
    )

    # Step E: Draw soft minimal warm-sand bodysuit (4x supersampled) + minimal ballet flats
    SS = 4
    ov = Image.new("RGBA", (w * SS, h * SS), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)

    # Delicate editorial floor shadow ellipse
    od.ellipse([348 * SS, 1054 * SS, 516 * SS, 1074 * SS], fill=(196, 186, 174, 88))

    # Minimal matte cream ballet flats (easily covered by sneakers or loafers)
    for lx, rx in [(373, 420), (444, 491)]:
        od.rounded_rectangle([lx * SS, 1034 * SS, rx * SS, 1063 * SS], radius=14 * SS, fill=(232, 224, 214, 255), outline=(176, 162, 147, 210), width=2 * SS)
        od.arc([lx * SS + 4 * SS, 1031 * SS, rx * SS - 4 * SS, 1048 * SS], start=0, end=180, fill=(182, 166, 150, 170), width=2 * SS)

    # Soft cylindrical-shaded neutral bodysuit (top + fitted short shorts)
    bodysuit_layer = Image.new("RGBA", (w * SS, h * SS), (0, 0, 0, 0))
    bd = ImageDraw.Draw(bodysuit_layer)

    # Build smooth torso/shorts silhouette mask
    left_body = [(274, 376), (310, 368), (355, 366), (402, 376), (432, 379), (475, 358), (525, 350), (590, 352)]
    right_body = [(y, 864 - x) for y, x in left_body]
    poly = [(int(x * SS), int(y * SS)) for y, x in left_body] + [
        (432 * SS, 594 * SS),
        (432 * SS, 540 * SS),
        (432 * SS, 594 * SS),
    ]
    # Better symmetric polygon with clean rounded inner thigh arch
    poly = (
        [(int(x * SS), int(y * SS)) for y, x in left_body]
        + [(425 * SS, 592 * SS), (425 * SS, 558 * SS), (429 * SS, 544 * SS), (435 * SS, 544 * SS), (439 * SS, 558 * SS), (439 * SS, 592 * SS)]
        + [(int(x * SS), int(y * SS)) for y, x in reversed(right_body)]
    )
    # Scoop neckline cut-out + thin straps
    mask_img = Image.new("L", (w * SS, h * SS), 0)
    md = ImageDraw.Draw(mask_img)
    md.polygon(poly, fill=255)
    # Carve delicate scoop neckline
    md.ellipse([392 * SS, 250 * SS, 472 * SS, 314 * SS], fill=0)
    # Tapered camisole straps curving cleanly into shoulders
    md.polygon([(380 * SS, 263 * SS), (390 * SS, 263 * SS), (395 * SS, 294 * SS), (376 * SS, 294 * SS)], fill=255)
    md.polygon([(474 * SS, 263 * SS), (484 * SS, 263 * SS), (488 * SS, 294 * SS), (469 * SS, 294 * SS)], fill=255)

    # Fill mask with silky cylindrical gradient (#ECE3D7 center -> #D4C5B3 edges)
    grad = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gpx = grad.load()
    for y in range(258, 600):
        for x in range(340, 524):
            dx = abs(x - 432) / 86.0
            cyl = min(1.0, dx ** 1.65)
            # Subtle waist shading near y=428
            waist = max(0.0, 1.0 - abs(y - 428) / 48.0) * 0.14
            base_c = _lerp_rgb((238, 229, 218), (208, 193, 175), min(1.0, cyl + waist))
            gpx[x, y] = (*base_c, 255)
    grad_ss = grad.resize((w * SS, h * SS), Image.Resampling.BILINEAR)
    bodysuit_layer.paste(grad_ss, (0, 0), mask_img)

    # Delicate editorial seam lines (neckline, waist band, leg hems)
    bd_edge = ImageDraw.Draw(ov)
    ov.alpha_composite(bodysuit_layer)
    seam = (176, 159, 140, 185)
    bd_edge.line([(368 * SS, 428 * SS), (496 * SS, 428 * SS)], fill=(185, 169, 150, 120), width=int(1.6 * SS))
    bd_edge.line([(352 * SS, 591 * SS), (426 * SS, 591 * SS)], fill=seam, width=2 * SS)
    bd_edge.line([(438 * SS, 591 * SS), (512 * SS, 591 * SS)], fill=seam, width=2 * SS)
    bd_edge.arc([392 * SS, 250 * SS, 472 * SS, 314 * SS], start=18, end=162, fill=seam, width=2 * SS)
    # Soft outer contour on sides of torso/shorts
    bd_edge.line([(int(x * SS), int(y * SS)) for y, x in left_body], fill=seam, width=2 * SS)
    bd_edge.line([(int(x * SS), int(y * SS)) for y, x in right_body], fill=seam, width=2 * SS)

    ov_down = ov.resize((w, h), Image.Resampling.LANCZOS)
    canvas.alpha_composite(ov_down)

    # Gentle feathering pass on junction seams (arms, thighs, calves)
    out_rgb = canvas.convert("RGB")
    soft_band = out_rgb.filter(ImageFilter.GaussianBlur(radius=1.5))
    blend_mask = Image.new("L", (w, h), 0)
    bmd = ImageDraw.Draw(blend_mask)
    for y0, y1 in [(375, 396), (710, 732), (900, 920)]:
        bmd.rectangle([302, y0, 562, y1], fill=175)
    blend_mask = blend_mask.filter(ImageFilter.GaussianBlur(radius=4.5))
    final_rgb = Image.composite(soft_band, out_rgb, blend_mask)

    # Ensure pure consistent studio background #F2EEE5 near edges/corners
    out_path = LAYERS_DIR / "avatar_base.png"
    final_rgb.save(out_path)
    print(f"Saved {out_path.name}: {final_rgb.size}")
    return final_rgb


def compose_look_with_shadow(base: Image.Image, layers: dict[str, Image.Image], keys: list[str]) -> Image.Image:
    comp = base.convert("RGBA").copy()
    w, h = comp.size
    sorted_keys = sorted(keys, key=lambda k: CALIBRATED_ANCHORS[k]["z"])
    for k in sorted_keys:
        a = CALIBRATED_ANCHORS[k]
        g = layers[k]
        box_w = int(round(w * a["width"]))
        box_h = int(round(h * a["height"]))
        box_x = int(round(w * a["left"]))
        box_y = int(round(h * a["top"]))

        # Fit garment cleanly preserving aspect ratio (centered horizontally, anchored top or bottom)
        fitted = g.copy()
        fitted.thumbnail((box_w, box_h), Image.Resampling.LANCZOS)
        fx = box_x + (box_w - fitted.width) // 2
        fy = box_y + (box_h - fitted.height) if k in ("sneakers_white", "loafers_cream") else box_y

        # Subtle contact drop shadow behind garment for editorial depth
        sh_alpha = fitted.split()[3].filter(ImageFilter.GaussianBlur(radius=6))
        sh_alpha = sh_alpha.point(lambda v: int(v * 0.22))
        shadow = Image.new("RGBA", fitted.size, (48, 36, 28, 0))
        shadow.putalpha(sh_alpha)
        comp.alpha_composite(shadow, (fx + 3, fy + 6))
        comp.alpha_composite(fitted, (fx, fy))

    return comp.convert("RGB")


def build_head_neck_overlay() -> Image.Image:
    """Extract clean front-layer face, hair tips, and neck from avatar-noche.jpg (864x1152).

    Used on top of garments (z=52) so chestnut hair falls naturally over collars/shoulders
    while the collarbone fades softly into the neckline.
    """
    src = Image.open(FASHION_DIR / "avatar-noche.jpg").convert("RGB")
    w, h = src.size  # 864 x 1152
    px = src.load()
    bg = (242, 238, 229)

    crop_h = 268
    visited = bytearray(w * crop_h)
    q: deque[tuple[int, int]] = deque()

    def push_bg(x: int, y: int) -> None:
        idx = y * w + x
        if visited[idx]:
            return
        c = px[x, y]
        if _color_dist(c, bg) < 22.0:
            visited[idx] = 1
            q.append((x, y))

    for x in range(w):
        push_bg(x, 0)
        push_bg(x, crop_h - 1)
    for y in range(crop_h):
        push_bg(0, y)
        push_bg(w - 1, y)

    while q:
        x, y = q.popleft()
        curr = px[x, y]
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < crop_h:
                idx = ny * w + nx
                if visited[idx]:
                    continue
                nc = px[nx, ny]
                if _color_dist(nc, bg) < 20.0 or (_color_dist(nc, curr) < 6.0 and _color_dist(nc, bg) < 34.0):
                    visited[idx] = 1
                    q.append((nx, ny))

    # Build full-size RGBA canvas so percentages match avatar_base.png 1:1
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    alpha_top = Image.new("L", (w, crop_h), 255)
    apx = alpha_top.load()

    for y in range(crop_h):
        row = y * w
        for x in range(w):
            if visited[row + x]:
                apx[x, y] = 0
                continue
            r, g, b = px[x, y]
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            # Strip dark black dress collar/shoulder pixels near bottom (y >= 240, lum < 85 & low warmth)
            if y >= 238 and lum < 82 and (r - b) < 22:
                apx[x, y] = 0
                continue
            # Also fade dark dress shoulder slivers flanking neck outside hair tips
            if y >= 248 and lum < 65 and (r - b) < 28:
                apx[x, y] = 0
                continue

    # Soft feather outer contour slightly
    alpha_top = alpha_top.filter(ImageFilter.GaussianBlur(radius=0.6))
    apx = alpha_top.load()

    # Smooth vertical fade on collarbone/neck center (y=244..266, x=390..474)
    # and gentle fade on hair tips bottom (y=254..267)
    for y in range(242, crop_h):
        for x in range(w):
            a = apx[x, y]
            if a == 0:
                continue
            if 390 <= x <= 474:
                t = max(0.0, min(1.0, (264 - y) / 20.0))
                apx[x, y] = int(round(a * t))
            elif y >= 254:
                t = max(0.0, min(1.0, (266 - y) / 12.0))
                apx[x, y] = int(round(a * t))

    top_rgba = src.crop((0, 0, w, crop_h)).convert("RGBA")
    top_rgba.putalpha(alpha_top)
    out.paste(top_rgba, (0, 0))

    out_path = LAYERS_DIR / "avatar_head_neck.png"
    out.save(out_path)
    print(f"Saved {out_path.name}: {out.size}")
    return out


def main() -> None:
    build_clean_logo()

    cutout_specs = {
        "top_white":      ("item-top-white.jpg", 18.0, 6.0, False, None),
        "knit_stripe":    ("item-knit-stripe.jpg", 28.0, 5.5, False, 5),
        "blazer_camel":   ("item-blazer-camel.jpg", 26.0, 10.0, True, None),
        "pants_beige":    ("item-pants-beige.jpg", 22.0, 8.0, True, None),
        "jeans_light":    ("item-jeans-light.jpg", 25.0, 9.0, True, None),
        "skirt_pleated":  ("item-skirt-pleated.jpg", 25.0, 9.0, True, None),
        "dress_black":    ("item-dress-black.jpg", 30.0, 12.0, True, None),
        "sneakers_white": ("item-sneakers-white.jpg", 18.0, 6.0, False, None),
        "loafers_cream":  ("item-loafers-cream.jpg", 22.0, 8.0, False, None),
        "bag_shoulder":   ("item-bag-shoulder.jpg", 26.0, 10.0, True, None),
    }

    layers: dict[str, Image.Image] = {}
    for key, (fname, bt, st, rs, tg) in cutout_specs.items():
        layers[key] = remove_studio_bg(
            FASHION_DIR / fname,
            LAYERS_DIR / f"{key}.png",
            bg_tol=bt,
            step_tol=st,
            remove_shadow=rs,
            texture_guard=tg,
        )

    base = build_clean_avatar_base()

    # 2x2 hybrid verification sheet
    combos = [
        ("Casual Chic", ["sneakers_white", "pants_beige", "top_white", "blazer_camel", "bag_shoulder"]),
        ("Minimalista", ["sneakers_white", "jeans_light", "knit_stripe", "bag_shoulder"]),
        ("Oficina Falda", ["loafers_cream", "skirt_pleated", "top_white", "blazer_camel"]),
        ("Noche Vestido", ["loafers_cream", "dress_black", "bag_shoulder"]),
    ]

    tile_w, tile_h = 432, 576
    sheet = Image.new("RGB", (tile_w * 2, tile_h * 2), (242, 238, 229))
    d = ImageDraw.Draw(sheet)
    for idx, (label, keys) in enumerate(combos):
        comp = compose_look_with_shadow(base, layers, keys).resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        tx = (idx % 2) * tile_w
        ty = (idx // 2) * tile_h
        sheet.paste(comp, (tx, ty))
        d.text((tx + 16, ty + 16), label, fill=(24, 24, 26))

    preview_path = SCRATCH_DIR / "avatar_hybrid_preview.jpg"
    sheet.save(preview_path, quality=92)
    print(f"Saved hybrid preview: {preview_path}")


if __name__ == "__main__":
    main()
