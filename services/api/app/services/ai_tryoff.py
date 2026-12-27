from __future__ import annotations

import asyncio
import base64
import json
from io import BytesIO
from typing import Any

import httpx
from PIL import Image

from app.config import settings
from app.services.image_cutout import (
    HEX_RE,
    is_light_garment,
    prepare_reference_jpeg,
    remove_studio_backdrop_to_webp_data_url,
    remove_studio_white_to_webp_data_url,
)

__all__ = [
    "AIExtractionError",
    "AIProviderBusyError",
    "HEX_RE",
    "detect_garments_gemini",
    "extract_garment_flux2_tryoff",
    "extract_garment_flux2_tryoff_with_status",
    "is_light_garment",
    "prepare_reference_jpeg",
    "remove_studio_backdrop_to_webp_data_url",
    "remove_studio_white_to_webp_data_url",
]


class AIExtractionError(Exception):
    """Raised when clean AI garment extraction fails without returning raw body crops."""

    def __init__(
        self,
        message: str,
        code: str = "extraction_failed",
        status_code: int = 503,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code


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


def _parse_retry_after(raw: str | None, fallback: float) -> float:
    if raw:
        try:
            val = float(raw.strip())
            return max(2.0, min(8.0, val))
        except ValueError:
            pass
    return fallback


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
        framing = (
            "isolated clean pair of shoes placed side by side at a slight three-quarter studio angle, "
            "completely empty inside with zero feet, zero ankles, zero legs, zero socks, zero floor"
        )
    elif slot == "bag":
        framing = (
            "isolated handbag standing upright cleanly centered facing forward "
            "with zero hands, zero arms, zero body"
        )
    else:
        framing = (
            "clean front-facing e-commerce flat-lay product photograph centered with full silhouette visible, "
            "completely empty unworn garment with sleeves/legs hanging naturally empty"
        )

    if is_light_garment(item):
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
        "No person, no body, no skin, no arms, no wrists, no hands, no fingers, no legs, no ankles, "
        "no feet, no head, no mannequin, no hanger, no floor, no room background, no other garments, "
        "no text, no watermark. Soft even studio lighting, preserve exact fabric color, texture, cut, and details."
    )


async def extract_garment_flux2_tryoff_with_status(
    ref_jpeg: bytes,
    item: dict[str, Any],
    client: httpx.AsyncClient,
) -> tuple[str | None, str | None]:
    """Run Cloudflare FLUX.2 Klein 4B Image-to-Image Try-Off and return (cutout_url, status).

    status is None on success, 'busy' on 429/503/timeout, or 'error' on other failures.
    """
    if not settings.cf_account_id or not settings.cf_api_token:
        return None, "error"

    url = (
        f"https://api.cloudflare.com/client/v4/accounts/"
        f"{settings.cf_account_id}/ai/run/{settings.cf_tryoff_model}"
    )
    prompt = _build_tryoff_prompt(item)
    busy_backoffs = (1.8, 3.5)

    for attempt in range(3):
        try:
            resp = await client.post(
                url,
                headers={"Authorization": f"Bearer {settings.cf_api_token}"},
                data={"prompt": prompt, "width": "512", "height": "512"},
                files={"input_image_0": ("ref.jpg", ref_jpeg, "image/jpeg")},
            )
        except httpx.TimeoutException:
            if attempt < 1:
                await asyncio.sleep(1.2)
                continue
            return None, "busy"
        except Exception:
            return None, "error"

        if resp.status_code in (429, 503):
            if attempt < 2:
                wait_s = min(6.0, _parse_retry_after(resp.headers.get("retry-after"), busy_backoffs[attempt]))
                await asyncio.sleep(wait_s)
                continue
            return None, "busy"

        if resp.status_code >= 500:
            if attempt < 2:
                await asyncio.sleep(1.5)
                continue
            return None, "error"

        if resp.status_code != 200:
            return None, "error"

        try:
            ctype = resp.headers.get("content-type", "")
            if "json" in ctype:
                img_b64 = resp.json().get("result", {}).get("image")
                if not img_b64:
                    return None, "error"
                raw_out = base64.b64decode(img_b64)
            else:
                raw_out = resp.content
            im = Image.open(BytesIO(raw_out))
            cutout = remove_studio_backdrop_to_webp_data_url(
                im,
                max_dim=440,
                contrast_backdrop=is_light_garment(item),
            )
            return cutout, None
        except Exception:
            return None, "error"

    return None, "error"


async def extract_garment_flux2_tryoff(
    ref_jpeg: bytes,
    item: dict[str, Any],
    client: httpx.AsyncClient,
) -> str | None:
    """Run Cloudflare FLUX.2 Klein 4B Image-to-Image Try-Off and strip studio backdrop."""
    cutout, _ = await extract_garment_flux2_tryoff_with_status(ref_jpeg, item, client)
    return cutout
