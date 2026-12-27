from __future__ import annotations

import asyncio
from abc import ABC, abstractmethod
from io import BytesIO
from typing import Any

import httpx
from PIL import Image, ImageOps

from app.config import settings
from app.services.ai_tryoff import (
    AIExtractionError,
    AIProviderBusyError,
    detect_garments_gemini,
    extract_garment_flux2_tryoff_with_status,
)
from app.services.image_cutout import cutout_garment_data_url, prepare_reference_jpeg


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
    Raises structured AIExtractionError / AIProviderBusyError instead of returning raw body crops.
    """

    async def analyze(self, image_bytes: bytes, filename: str, mode: str = "outfit", slot: str = "torso") -> dict[str, Any]:
        try:
            ref_jpeg, orig_w, orig_h = prepare_reference_jpeg(image_bytes, max_dim=896)
        except Exception as exc:
            raise AIExtractionError(
                "No pudimos leer esta imagen. Intenta tomar la foto nuevamente.",
                code="invalid_image",
                status_code=400,
            ) from exc

        try:
            detected_style, items = await detect_garments_gemini(ref_jpeg, mode=mode, preferred_slot=slot)
            if not items:
                raise AIExtractionError(
                    "No detectamos prendas claras en esta foto. Intenta con mejor luz y cuerpo completo.",
                    code="no_garments",
                    status_code=422,
                )
        except (AIProviderBusyError, AIExtractionError):
            raise
        except Exception as exc:
            raise AIExtractionError(
                "No pudimos analizar esta foto en este momento. Intenta de nuevo.",
                code="vision_failed",
                status_code=503,
            ) from exc

        cf_ready = bool(settings.cf_account_id and settings.cf_api_token)
        if not cf_ready:
            raise AIExtractionError(
                "El estudio de recorte no está disponible en este momento.",
                code="tryoff_unavailable",
                status_code=503,
            )

        sem = asyncio.Semaphore(2)
        async with httpx.AsyncClient(timeout=26.0) as client:
            async def _run_one(item: dict[str, Any]) -> tuple[str | None, str | None]:
                async with sem:
                    return await extract_garment_flux2_tryoff_with_status(ref_jpeg, item, client)

            results = await asyncio.gather(*(_run_one(it) for it in items))

        candidates: list[dict[str, Any]] = []
        any_busy = False
        for item, (ai_cutout, status) in zip(items, results):
            if ai_cutout:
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
                    "cutout_data_url": ai_cutout,
                })
            elif status == "busy":
                any_busy = True

        if not candidates:
            if any_busy:
                raise AIProviderBusyError(
                    message="El estudio IA está atendiendo muchas fotos ahora mismo. Reintentando tu turno automáticamente…",
                    retry_after_seconds=6,
                    provider="cloudflare",
                )
            raise AIExtractionError(
                "No pudimos aislar las prendas limpiamente en esta foto. Intenta con buena luz o repite la captura.",
                code="tryoff_failed",
                status_code=503,
            )

        if len(candidates) == len(items):
            count_word = "prenda lista" if len(candidates) == 1 else "prendas listas"
            note = f"{len(candidates)} {count_word} sin fondo. Toca para editar antes de guardar."
        else:
            note = (
                f"Aislamos {len(candidates)} de {len(items)} prendas limpias. "
                "Si faltó alguna, súbela individualmente en '1 Prenda'."
            )

        return {
            "provider": "gemini+cf_flux2_tryoff",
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
