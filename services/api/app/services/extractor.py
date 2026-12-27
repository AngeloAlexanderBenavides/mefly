from __future__ import annotations

import asyncio
import base64
from abc import ABC, abstractmethod
from collections import deque
from io import BytesIO
from typing import Any

import httpx
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

from app.config import settings
from app.services.ai_tryoff import (
    AIProviderBusyError,
    detect_garments_gemini,
    extract_garment_flux2_tryoff,
    prepare_reference_jpeg,
)


NAMED_COLORS: list[tuple[str, str, tuple[int, int, int]]] = [
    ("Blanco", "#F7F5F2", (245, 243, 240)),
    ("Marfil", "#EDE5D8", (237, 229, 216)),
    ("Beige", "#D5C0A2", (213, 192, 162)),
    ("Camel", "#B89068", (184, 144, 104)),
    ("Terracota", "#C98A7E", (201, 138, 126)),
    ("Negro", "#1F1F22", (31, 31, 34)),
    ("Gris", "#8A8783", (138, 135, 131)),
    ("Café", "#554238", (85, 66, 56)),
    ("Azul", "#5B7896", (91, 120, 150)),
    ("Celeste", "#A8C0D6", (168, 192, 214)),
    ("Verde", "#5E8B73", (94, 139, 115)),
    ("Rosa", "#D9AEB2", (217, 174, 178)),
]

SLOT_META: dict[str, tuple[str, str, str, int]] = {
    "torso": ("Top", "Tops", "top_white", 1),
    "outer": ("Abrigo", "Abrigos", "blazer_camel", 3),
    "legs": ("Pantalón", "Inferiores", "pants_beige", 2),
    "dress": ("Vestido", "Vestidos", "dress_black", 2),
    "shoes": ("Calzado", "Calzado", "sneakers_white", 2),
    "bag": ("Bolso", "Accesorios", "bag_shoulder", 1),
}


def _color_dist(a: tuple[int, int, int], b: tuple[int, int, int]) -> float:
    return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) ** 0.5


def _closest_color_name(rgb: tuple[int, int, int]) -> tuple[str, str]:
    best_name, best_hex = "Neutro", "#C9BFAF"
    best_dist = float("inf")
    for name, hex_code, ref in NAMED_COLORS:
        dist = sum((a - b) ** 2 for a, b in zip(rgb, ref))
        if dist < best_dist:
            best_dist = dist
            best_name = name
            best_hex = hex_code
    return best_name, best_hex


def _zone_dominant_color(img: Image.Image, top_frac: float, bottom_frac: float, side_pad: float = 0.25) -> tuple[str, str]:
    w, h = img.size
    left = int(w * side_pad)
    right = int(w * (1.0 - side_pad))
    top = int(h * top_frac)
    bottom = int(h * bottom_frac)
    crop = img.crop((left, top, max(left + 1, right), max(top + 1, bottom))).resize((32, 32))
    pixels = list(crop.getdata())
    if not pixels:
        return "Neutro", "#D5C0A2"
    r = sum(p[0] for p in pixels) // len(pixels)
    g = sum(p[1] for p in pixels) // len(pixels)
    b = sum(p[2] for p in pixels) // len(pixels)
    return _closest_color_name((r, g, b))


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
        if _color_dist(px[x, y], bg_avg) < tol + 10:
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
                if _color_dist(nc, bg_avg) < tol or (_color_dist(nc, curr) < 8.5 and _color_dist(nc, bg_avg) < tol * 1.6):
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
        bbox = (max(0, bbox[0] - pad), max(0, bbox[1] - pad), min(w, bbox[2] + pad), min(h, bbox[3] + pad))
        out = out.crop(bbox)
    return _encode_png_data_url(out)


class GarmentExtractor(ABC):
    """Contract for garment extraction providers."""

    @abstractmethod
    async def analyze(self, image_bytes: bytes, filename: str, mode: str = "outfit", slot: str = "torso") -> dict[str, Any]:
        raise NotImplementedError


class LocalPreviewExtractor(GarmentExtractor):
    """Lightweight Pillow analyzer that extracts real dominant colors and PNG cutouts by zone."""

    async def analyze(self, image_bytes: bytes, filename: str, mode: str = "outfit", slot: str = "torso") -> dict[str, Any]:
        img = Image.open(BytesIO(image_bytes))
        img = ImageOps.exif_transpose(img).convert("RGB")
        width, height = img.size

        if mode == "single":
            target_slot = slot if slot in SLOT_META else "torso"
            label, category, svg_key, warmth = SLOT_META[target_slot]
            color_name, color_hex = _zone_dominant_color(img, 0.15, 0.85, side_pad=0.18)
            cutout_url = cutout_garment_data_url(img, max_dim=440)
            return {
                "provider": "local_cutout",
                "ai_ready_note": "Recorte local listo. Configura GEMINI_API_KEY + CF_API_TOKEN para extracción IA sin cuerpo.",
                "filename": filename,
                "image": {"width": width, "height": height, "orientation": "portrait" if height >= width else "landscape"},
                "detected_style": "Casual Chic",
                "candidates": [
                    {
                        "name": f"{label} {color_name}",
                        "category": category,
                        "slot": target_slot,
                        "color": color_name,
                        "color_hex": color_hex,
                        "svg_key": svg_key,
                        "confidence": 0.94,
                        "warmth_level": warmth,
                        "style_tags": ["Casual Chic", "Diario"],
                        "cutout_data_url": cutout_url,
                    }
                ],
            }

        def crop_zone(t: float, b: float, pad_x: float = 0.14) -> Image.Image:
            return img.crop((int(width * pad_x), int(height * t), int(width * (1.0 - pad_x)), int(height * b)))

        top_color, top_hex = _zone_dominant_color(img, 0.18, 0.46)
        bottom_color, bottom_hex = _zone_dominant_color(img, 0.48, 0.78)
        shoe_color, shoe_hex = _zone_dominant_color(img, 0.80, 0.96)

        candidates = [
            {
                "name": f"Top {top_color}",
                "category": "Tops",
                "slot": "torso",
                "color": top_color,
                "color_hex": top_hex,
                "svg_key": "top_white",
                "confidence": 0.92,
                "warmth_level": 2,
                "style_tags": ["Casual Chic", "Diario"],
                "cutout_data_url": cutout_garment_data_url(crop_zone(0.16, 0.50, 0.16), max_dim=360),
            },
            {
                "name": f"Pantalón {bottom_color}",
                "category": "Inferiores",
                "slot": "legs",
                "color": bottom_color,
                "color_hex": bottom_hex,
                "svg_key": "pants_beige",
                "confidence": 0.89,
                "warmth_level": 2,
                "style_tags": ["Casual Chic", "Oficina"],
                "cutout_data_url": cutout_garment_data_url(crop_zone(0.45, 0.82, 0.18), max_dim=360),
            },
            {
                "name": f"Calzado {shoe_color}",
                "category": "Calzado",
                "slot": "shoes",
                "color": shoe_color,
                "color_hex": shoe_hex,
                "svg_key": "sneakers_white",
                "confidence": 0.81,
                "warmth_level": 2,
                "style_tags": ["Urbano", "Diario"],
                "cutout_data_url": cutout_garment_data_url(crop_zone(0.78, 0.98, 0.16), max_dim=320),
            },
        ]

        return {
            "provider": "local_cutout",
            "ai_ready_note": "Recortes PNG por zona generados localmente. Configura GEMINI_API_KEY + CF_API_TOKEN para extracción IA limpia.",
            "filename": filename,
            "image": {"width": width, "height": height, "orientation": "portrait" if height >= width else "landscape"},
            "detected_style": "Casual Chic",
            "candidates": candidates,
        }


class HybridAITryOffExtractor(GarmentExtractor):
    """2-stage AI Try-Off extractor:

    1. Gemini 3.5 Flash Lite detects all garments, labels, colors, style tags, and boxes.
    2. Cloudflare Workers AI FLUX.2 Klein 4B extracts each garment flat-lay without body/arms,
       and Pillow strips the pure-white backdrop into a compact RGBA WebP.
    Falls back cleanly to box crop or local preview if any external stage fails.
    """

    async def analyze(self, image_bytes: bytes, filename: str, mode: str = "outfit", slot: str = "torso") -> dict[str, Any]:
        try:
            ref_jpeg, orig_w, orig_h = prepare_reference_jpeg(image_bytes, max_dim=896)
            detected_style, items = await detect_garments_gemini(ref_jpeg, mode=mode, preferred_slot=slot)
            if not items:
                raise ValueError("No garments detected by Gemini")
        except AIProviderBusyError:
            raise
        except Exception:
            return await LocalPreviewExtractor().analyze(image_bytes, filename, mode=mode, slot=slot)

        orig_img = ImageOps.exif_transpose(Image.open(BytesIO(image_bytes))).convert("RGB")
        cf_ready = bool(settings.cf_account_id and settings.cf_api_token)
        tryoff_successes = 0

        if cf_ready:
            sem = asyncio.Semaphore(4)
            async with httpx.AsyncClient(timeout=35.0) as client:
                async def _run_one(item: dict[str, Any]) -> str | None:
                    async with sem:
                        return await extract_garment_flux2_tryoff(ref_jpeg, item, client)

                cutouts = await asyncio.gather(*(_run_one(it) for it in items))
        else:
            cutouts = [None] * len(items)

        candidates: list[dict[str, Any]] = []
        for item, ai_cutout in zip(items, cutouts):
            if ai_cutout:
                cutout_url = ai_cutout
                tryoff_successes += 1
            else:
                y1, x1, y2, x2 = item["box_2d"]
                crop = orig_img.crop((
                    int(orig_w * (x1 / 1000.0)),
                    int(orig_h * (y1 / 1000.0)),
                    max(int(orig_w * (x1 / 1000.0)) + 2, int(orig_w * (x2 / 1000.0))),
                    max(int(orig_h * (y1 / 1000.0)) + 2, int(orig_h * (y2 / 1000.0))),
                ))
                cutout_url = cutout_garment_data_url(crop, max_dim=400)

            candidates.append({
                "name": item["name"],
                "category": item["category"],
                "slot": item["slot"],
                "color": item["color"],
                "color_hex": item["color_hex"],
                "svg_key": item["svg_key"],
                "confidence": item["confidence"],
                "warmth_level": item["warmth_level"],
                "style_tags": item["style_tags"],
                "cutout_data_url": cutout_url,
            })

        if tryoff_successes > 0:
            provider = "gemini+cf_flux2_tryoff"
            note = f"✨ Try-Off IA: {tryoff_successes}/{len(candidates)} prendas extraídas sin fondo ni cuerpo."
        else:
            provider = "gemini_crop"
            note = "Prendas detectadas con Gemini Vision. Configura Cloudflare Workers AI para extracción sin cuerpo."

        return {
            "provider": provider,
            "ai_ready_note": note,
            "filename": filename,
            "image": {"width": orig_w, "height": orig_h, "orientation": "portrait" if orig_h >= orig_w else "landscape"},
            "detected_style": detected_style,
            "candidates": candidates,
        }


def get_extractor() -> GarmentExtractor:
    if settings.gemini_api_key:
        return HybridAITryOffExtractor()
    return LocalPreviewExtractor()
