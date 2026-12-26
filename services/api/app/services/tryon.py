from __future__ import annotations

import base64
import hashlib
import json
import os
import tempfile
from abc import ABC, abstractmethod
from io import BytesIO
from pathlib import Path
from typing import Any

import httpx
from PIL import Image, ImageFilter

from app.config import settings

ROOT_DIR = Path(__file__).resolve().parents[4]
LAYERS_DIR = ROOT_DIR / "apps" / "mobile" / "assets" / "fashion" / "layers"


def _resolve_cache_dir() -> Path:
    if os.environ.get("VERCEL"):
        target = Path(tempfile.gettempdir()) / "mefly-tryon"
        target.mkdir(parents=True, exist_ok=True)
        return target
    local_target = Path(__file__).resolve().parents[2] / ".cache" / "tryon"
    try:
        local_target.mkdir(parents=True, exist_ok=True)
        return local_target
    except OSError:
        fallback = Path(tempfile.gettempdir()) / "mefly-tryon"
        fallback.mkdir(parents=True, exist_ok=True)
        return fallback


CACHE_DIR = _resolve_cache_dir()

SLOT_ANCHORS: dict[str, dict[str, float | int]] = {
    "shoes": {"left": 0.370, "top": 0.835, "width": 0.260, "height": 0.115, "z": 15},
    "legs":  {"left": 0.352, "top": 0.382, "width": 0.296, "height": 0.495, "z": 25},
    "torso": {"left": 0.340, "top": 0.214, "width": 0.320, "height": 0.218, "z": 35},
    "dress": {"left": 0.318, "top": 0.214, "width": 0.364, "height": 0.418, "z": 38},
    "outer": {"left": 0.292, "top": 0.206, "width": 0.416, "height": 0.308, "z": 45},
    "bag":   {"left": 0.515, "top": 0.232, "width": 0.168, "height": 0.236, "z": 55},
}

SILHOUETTE_ANCHORS: dict[str, dict[str, float | int]] = {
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


def _decode_data_url(data_url: str) -> Image.Image | None:
    if not data_url or not data_url.startswith("data:image/"):
        return None
    try:
        _, b64 = data_url.split(",", 1)
        raw = base64.b64decode(b64)
        return Image.open(BytesIO(raw)).convert("RGBA")
    except Exception:
        return None


def _encode_jpeg_data_url(im: Image.Image, quality: int = 90) -> str:
    buf = BytesIO()
    im.convert("RGB").save(buf, format="JPEG", quality=quality, optimize=True)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def _file_to_data_url(path: Path, mime: str = "image/jpeg") -> str:
    raw = path.read_bytes()
    return f"data:{mime};base64," + base64.b64encode(raw).decode("ascii")


def _compute_cache_key(provider_name: str, mood: str, items: list[dict[str, Any]]) -> str:
    normalized = sorted(
        [
            {
                "id": it.get("id", ""),
                "slot": it.get("slot", ""),
                "svg_key": it.get("svg_key", ""),
                "img_hash": hashlib.sha1((it.get("image_data_url") or "").encode("utf-8")).hexdigest()[:12],
            }
            for it in items
        ],
        key=lambda x: (x["slot"], x["id"]),
    )
    payload = json.dumps({"p": provider_name, "m": mood, "i": normalized}, sort_keys=True)
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()[:24]


def _resolve_anchor(item: dict[str, Any]) -> dict[str, float | int]:
    # Uploaded custom photos always use generic slot anchors unless svg_key matches cleanly
    svg_key = str(item.get("svg_key") or "")
    slot = str(item.get("slot") or "torso")
    if item.get("image_data_url"):
        return SLOT_ANCHORS.get(slot, SLOT_ANCHORS["torso"])
    return SILHOUETTE_ANCHORS.get(svg_key, SLOT_ANCHORS.get(slot, SLOT_ANCHORS["torso"]))


def _load_garment_rgba(item: dict[str, Any]) -> Image.Image | None:
    if item.get("image_data_url"):
        decoded = _decode_data_url(str(item["image_data_url"]))
        if decoded is not None:
            return decoded
    svg_key = str(item.get("svg_key") or "")
    for ext in (".webp", ".png"):
        layer_path = LAYERS_DIR / f"{svg_key}{ext}"
        if layer_path.exists():
            return Image.open(layer_path).convert("RGBA")
    return None


def _compose_studio_layers(mood: str, items: list[dict[str, Any]]) -> Image.Image:
    base_path = LAYERS_DIR / "avatar_base.png"
    base = Image.open(base_path).convert("RGBA")
    w, h = base.size

    ordered = sorted(items, key=lambda it: int(_resolve_anchor(it)["z"]))
    for it in ordered:
        layer = _load_garment_rgba(it)
        if layer is None:
            continue
        anchor = _resolve_anchor(it)
        box_w = int(round(w * float(anchor["width"])))
        box_h = int(round(h * float(anchor["height"])))
        box_x = int(round(w * float(anchor["left"])))
        box_y = int(round(h * float(anchor["top"])))

        fitted = layer.copy()
        fitted.thumbnail((box_w, box_h), Image.Resampling.LANCZOS)
        fx = box_x + (box_w - fitted.width) // 2
        fy = box_y + (box_h - fitted.height) if it.get("slot") == "shoes" else box_y

        # Soft editorial contact shadow behind layer
        alpha_ch = fitted.split()[3].filter(ImageFilter.GaussianBlur(radius=6))
        sh_alpha = alpha_ch.point(lambda v: int(v * 0.24))
        shadow = Image.new("RGBA", fitted.size, (45, 34, 26, 0))
        shadow.putalpha(sh_alpha)
        base.alpha_composite(shadow, (fx + 3, fy + 6))
        base.alpha_composite(fitted, (fx, fy))

    return base.convert("RGB")


class TryOnProvider(ABC):
    name: str = "base"
    ai_vton: bool = False

    @abstractmethod
    async def render(self, mood: str, items: list[dict[str, Any]]) -> dict[str, Any]:
        raise NotImplementedError


class LocalCompositeTryOnProvider(TryOnProvider):
    name = "local_composite"
    ai_vton = False

    async def render(self, mood: str, items: list[dict[str, Any]]) -> dict[str, Any]:
        cache_key = _compute_cache_key(self.name, mood, items)
        cache_file = CACHE_DIR / f"{cache_key}.jpg"
        if cache_file.exists():
            return {
                "image_data_url": _file_to_data_url(cache_file, "image/jpeg"),
                "provider": self.name,
                "ai_vton": False,
                "cached": True,
                "note": "Ajuste rápido servido desde caché local. Agrega FASHN_API_KEY, GEMINI_API_KEY o FAL_KEY en services/api/.env para drapeado IA realista.",
            }

        composed = _compose_studio_layers(mood, items)
        composed.save(cache_file, format="JPEG", quality=92, optimize=True)
        return {
            "image_data_url": _encode_jpeg_data_url(composed, quality=92),
            "provider": self.name,
            "ai_vton": False,
            "cached": False,
            "note": "Composición de estudio generada con sombras de contacto (sin IA externa). Agrega FASHN_API_KEY, GEMINI_API_KEY o FAL_KEY en services/api/.env para ajuste de tela IA.",
        }


class FashnTryOnProvider(TryOnProvider):
    name = "fashn"
    ai_vton = True

    async def render(self, mood: str, items: list[dict[str, Any]]) -> dict[str, Any]:
        cache_key = _compute_cache_key(self.name, mood, items)
        cache_file = CACHE_DIR / f"{cache_key}.jpg"
        if cache_file.exists():
            return {
                "image_data_url": _file_to_data_url(cache_file, "image/jpeg"),
                "provider": self.name,
                "ai_vton": True,
                "cached": True,
                "note": "Ajuste realista FASHN servido desde caché.",
            }

        primary = next((i for i in items if i.get("slot") in ("dress", "torso", "outer")), None)
        if not primary:
            return await LocalCompositeTryOnProvider().render(mood, items)

        garment_rgba = _load_garment_rgba(primary)
        base_path = LAYERS_DIR / "avatar_base.png"
        if garment_rgba is None or not base_path.exists():
            return await LocalCompositeTryOnProvider().render(mood, items)

        try:
            g_buf = BytesIO()
            garment_rgba.convert("RGB").save(g_buf, format="JPEG", quality=92)
            garment_url = "data:image/jpeg;base64," + base64.b64encode(g_buf.getvalue()).decode("ascii")
            model_url = _file_to_data_url(base_path, "image/png")

            category_map = {"torso": "tops", "outer": "tops", "legs": "bottoms", "dress": "one-pieces"}
            async with httpx.AsyncClient(timeout=45.0) as client:
                run_res = await client.post(
                    "https://api.fashn.ai/v1/run",
                    headers={"Authorization": f"Bearer {settings.fashn_api_key}"},
                    json={
                        "model_image": model_url,
                        "garment_image": garment_url,
                        "category": category_map.get(str(primary.get("slot")), "auto"),
                    },
                )
                run_res.raise_for_status()
                job_id = run_res.json().get("id")
                for _ in range(20):
                    poll = await client.get(
                        f"https://api.fashn.ai/v1/status/{job_id}",
                        headers={"Authorization": f"Bearer {settings.fashn_api_key}"},
                    )
                    poll.raise_for_status()
                    pdata = poll.json()
                    if pdata.get("status") == "completed" and pdata.get("output"):
                        out_url = pdata["output"][0]
                        img_resp = await client.get(out_url)
                        img_resp.raise_for_status()
                        cache_file.write_bytes(img_resp.content)
                        return {
                            "image_data_url": _file_to_data_url(cache_file, "image/jpeg"),
                            "provider": self.name,
                            "ai_vton": True,
                            "cached": False,
                            "note": "Ajuste realista generado con FASHN Virtual Try-On.",
                        }
                    if pdata.get("status") == "failed":
                        break
        except Exception:
            pass

        fb = await LocalCompositeTryOnProvider().render(mood, items)
        fb["note"] = "FASHN no respondió — mostrando composición de estudio local."
        return fb


class GeminiTryOnProvider(TryOnProvider):
    name = "gemini"
    ai_vton = True

    async def render(self, mood: str, items: list[dict[str, Any]]) -> dict[str, Any]:
        cache_key = _compute_cache_key(self.name, mood, items)
        cache_file = CACHE_DIR / f"{cache_key}.jpg"
        if cache_file.exists():
            return {
                "image_data_url": _file_to_data_url(cache_file, "image/jpeg"),
                "provider": self.name,
                "ai_vton": True,
                "cached": True,
                "note": "Ajuste realista Gemini servido desde caché.",
            }

        try:
            composed = _compose_studio_layers(mood, items)
            buf = BytesIO()
            composed.save(buf, format="JPEG", quality=90)
            b64_img = base64.b64encode(buf.getvalue()).decode("ascii")
            prompt = (
                "Refine this fashion avatar wearing the layered garments so every piece fits naturally "
                "on the body with realistic fabric drape, shadows, folds, and sleeves. Keep the exact "
                "same face, chestnut hair, neutral cream studio background #F2EEE5, and standing pose."
            )
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp-image-generation:generateContent?key={settings.gemini_api_key}"
            async with httpx.AsyncClient(timeout=45.0) as client:
                resp = await client.post(
                    url,
                    json={
                        "contents": [
                            {
                                "parts": [
                                    {"text": prompt},
                                    {"inlineData": {"mimeType": "image/jpeg", "data": b64_img}},
                                ]
                            }
                        ],
                        "generationConfig": {"responseModalities": ["TEXT", "IMAGE"]},
                    },
                )
                resp.raise_for_status()
                parts = resp.json().get("candidates", [{}])[0].get("content", {}).get("parts", [])
                for part in parts:
                    inline = part.get("inlineData") or part.get("inline_data")
                    if inline and inline.get("data"):
                        raw = base64.b64decode(inline["data"])
                        cache_file.write_bytes(raw)
                        return {
                            "image_data_url": _file_to_data_url(cache_file, "image/jpeg"),
                            "provider": self.name,
                            "ai_vton": True,
                            "cached": False,
                            "note": "Ajuste realista refinado con Gemini Image.",
                        }
        except Exception:
            pass

        fb = await LocalCompositeTryOnProvider().render(mood, items)
        fb["note"] = "Gemini no respondió — mostrando composición de estudio local."
        return fb


class FalTryOnProvider(TryOnProvider):
    name = "fal"
    ai_vton = True

    async def render(self, mood: str, items: list[dict[str, Any]]) -> dict[str, Any]:
        cache_key = _compute_cache_key(self.name, mood, items)
        cache_file = CACHE_DIR / f"{cache_key}.jpg"
        if cache_file.exists():
            return {
                "image_data_url": _file_to_data_url(cache_file, "image/jpeg"),
                "provider": self.name,
                "ai_vton": True,
                "cached": True,
                "note": "Ajuste realista Fal.ai servido desde caché.",
            }

        primary = next((i for i in items if i.get("slot") in ("dress", "torso", "outer")), None)
        base_path = LAYERS_DIR / "avatar_base.png"
        if not primary or not base_path.exists():
            return await LocalCompositeTryOnProvider().render(mood, items)

        garment_rgba = _load_garment_rgba(primary)
        if garment_rgba is None:
            return await LocalCompositeTryOnProvider().render(mood, items)

        try:
            g_buf = BytesIO()
            garment_rgba.convert("RGB").save(g_buf, format="JPEG", quality=92)
            garment_url = "data:image/jpeg;base64," + base64.b64encode(g_buf.getvalue()).decode("ascii")
            model_url = _file_to_data_url(base_path, "image/png")

            async with httpx.AsyncClient(timeout=60.0) as client:
                resp = await client.post(
                    "https://fal.run/fal-ai/fashn/tryon/v1.5",
                    headers={"Authorization": f"Key {settings.fal_key}"},
                    json={"model_image": model_url, "garment_image": garment_url, "category": "auto"},
                )
                resp.raise_for_status()
                images = resp.json().get("images") or []
                if images and images[0].get("url"):
                    img_resp = await client.get(images[0]["url"])
                    img_resp.raise_for_status()
                    cache_file.write_bytes(img_resp.content)
                    return {
                        "image_data_url": _file_to_data_url(cache_file, "image/jpeg"),
                        "provider": self.name,
                        "ai_vton": True,
                        "cached": False,
                        "note": "Ajuste realista generado con Fal.ai.",
                    }
        except Exception:
            pass

        fb = await LocalCompositeTryOnProvider().render(mood, items)
        fb["note"] = "Fal.ai no respondió — mostrando composición de estudio local."
        return fb


def get_tryon_provider() -> TryOnProvider:
    pref = settings.tryon_provider.lower().strip()
    if pref == "fashn" and settings.fashn_api_key:
        return FashnTryOnProvider()
    if pref == "gemini" and settings.gemini_api_key:
        return GeminiTryOnProvider()
    if pref == "fal" and settings.fal_key:
        return FalTryOnProvider()
    if pref == "local_composite":
        return LocalCompositeTryOnProvider()
    if settings.fashn_api_key:
        return FashnTryOnProvider()
    if settings.gemini_api_key:
        return GeminiTryOnProvider()
    if settings.fal_key:
        return FalTryOnProvider()
    return LocalCompositeTryOnProvider()


def count_cache_entries() -> int:
    return sum(1 for p in CACHE_DIR.glob("*.jpg"))
