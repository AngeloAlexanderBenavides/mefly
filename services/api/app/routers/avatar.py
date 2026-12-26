from __future__ import annotations

from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.services.tryon import count_cache_entries, get_tryon_provider

router = APIRouter(prefix="/avatar", tags=["avatar"])


class TryOnItem(BaseModel):
    id: str = ""
    slot: str
    name: str = ""
    svg_key: str = ""
    image_data_url: str | None = None


class TryOnRequest(BaseModel):
    mood: str = "Casual Chic"
    items: list[TryOnItem] = Field(default_factory=list)


@router.get("/status")
async def avatar_status() -> dict:
    provider = get_tryon_provider()
    return {
        "provider": provider.name,
        "ai_vton_enabled": provider.ai_vton,
        "cache_entries": count_cache_entries(),
    }


@router.post("/try-on")
async def avatar_try_on(payload: TryOnRequest) -> dict:
    provider = get_tryon_provider()
    items = [item.model_dump() for item in payload.items]
    return await provider.render(payload.mood, items)
