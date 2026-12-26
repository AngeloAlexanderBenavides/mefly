from __future__ import annotations

import random
from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/recommendations", tags=["recommendations"])

Slot = Literal["torso", "legs", "dress", "outer", "shoes", "bag", "glasses"]


class GarmentInput(BaseModel):
    id: str
    name: str
    category: str
    slot: Slot
    color: str = "Neutro"
    warmth_level: int = Field(default=2, ge=1, le=5)
    style_tags: list[str] = Field(default_factory=list)
    wear_count: int = 0


class WeatherFlagsInput(BaseModel):
    temp_c: float = 21.0
    needs_outerwear: bool = False
    rain_risk: bool = False
    warm_day: bool = False


class DailyRecommendationRequest(BaseModel):
    garments: list[GarmentInput]
    mood: str = "Casual Chic"
    weather: WeatherFlagsInput = Field(default_factory=WeatherFlagsInput)
    locked_slots: list[str] = Field(default_factory=list)
    current_equipped: dict[str, str | None] = Field(default_factory=dict)


def _pick_weighted(items: list[GarmentInput], mood: str, prefer_warm: bool, exclude_id: str | None) -> GarmentInput | None:
    if not items:
        return None
    mood_low = mood.lower()
    scored: list[tuple[float, GarmentInput]] = []
    for item in items:
        score = 10.0
        # Rotate clothes with fewer wears
        score += max(0.0, 6.0 - item.wear_count * 0.5)
        # Mood affinity
        if any(mood_low in tag.lower() or tag.lower() in mood_low for tag in item.style_tags):
            score += 6.0
        # Weather warmth affinity
        if prefer_warm:
            score += item.warmth_level * 1.6
        else:
            score += (6 - item.warmth_level) * 1.1
        # Encourage variety when shuffling
        if exclude_id and item.id == exclude_id and len(items) > 1:
            score -= 8.0
        # Tiny jitter for fresh suggestions
        score += random.uniform(0, 3.0)
        scored.append((score, item))
    scored.sort(key=lambda pair: pair[0], reverse=True)
    return scored[0][1]


@router.post("/daily")
async def recommend_daily_outfit(payload: DailyRecommendationRequest) -> dict:
    """Recommend a balanced outfit respecting locked slots, mood and weather."""
    locked = set(payload.locked_slots)
    current = payload.current_equipped
    prefer_warm = payload.weather.needs_outerwear or payload.weather.rain_risk or payload.weather.temp_c <= 19

    by_slot: dict[str, list[GarmentInput]] = {
        "torso": [],
        "legs": [],
        "dress": [],
        "outer": [],
        "shoes": [],
        "bag": [],
        "glasses": [],
    }
    for g in payload.garments:
        by_slot.setdefault(g.slot, []).append(g)

    equipped: dict[str, str | None] = {
        "torso": current.get("torso") if "torso" in locked else None,
        "legs": current.get("legs") if "legs" in locked else None,
        "dress": current.get("dress") if "torso" in locked else None,
        "outer": current.get("outer") if "outer" in locked else None,
        "shoes": current.get("shoes") if "shoes" in locked else None,
        "bag": current.get("bag") if "bag" in locked else None,
        "glasses": current.get("glasses") if "glasses" in locked else None,
    }

    can_use_dress = (
        "torso" not in locked
        and "legs" not in locked
        and len(by_slot["dress"]) > 0
        and not payload.weather.rain_risk
    )
    use_dress = can_use_dress and (
        payload.mood.lower() in {"noche", "boho"} or random.random() < 0.25
    )

    if use_dress:
        picked = _pick_weighted(by_slot["dress"], payload.mood, prefer_warm, current.get("dress"))
        equipped["dress"] = picked.id if picked else None
        equipped["torso"] = None
        equipped["legs"] = None
    else:
        if "torso" not in locked:
            equipped["dress"] = None
            picked_top = _pick_weighted(by_slot["torso"], payload.mood, prefer_warm, current.get("torso"))
            equipped["torso"] = picked_top.id if picked_top else None
        if "legs" not in locked and not equipped["dress"]:
            picked_leg = _pick_weighted(by_slot["legs"], payload.mood, prefer_warm, current.get("legs"))
            equipped["legs"] = picked_leg.id if picked_leg else None

    if "outer" not in locked:
        should_add_outer = (
            payload.weather.needs_outerwear
            or payload.weather.rain_risk
            or payload.mood.lower() in {"oficina", "lluvia"}
            or (not payload.weather.warm_day and random.random() < 0.65)
        )
        if should_add_outer and by_slot["outer"]:
            picked_outer = _pick_weighted(by_slot["outer"], payload.mood, prefer_warm, current.get("outer"))
            equipped["outer"] = picked_outer.id if picked_outer else None
        else:
            equipped["outer"] = None

    if "shoes" not in locked:
        picked_shoes = _pick_weighted(by_slot["shoes"], payload.mood, prefer_warm, current.get("shoes"))
        equipped["shoes"] = picked_shoes.id if picked_shoes else None

    if "bag" not in locked and by_slot["bag"]:
        equipped["bag"] = by_slot["bag"][0].id

    if "glasses" not in locked and by_slot["glasses"]:
        equipped["glasses"] = by_slot["glasses"][0].id if (not payload.weather.rain_risk and payload.weather.temp_c >= 19) else None

    if payload.weather.rain_risk:
        reason = "Elegimos capa exterior y calzado cerrado pensando en la lluvia."
    elif payload.weather.needs_outerwear:
        reason = f"Armado para {round(payload.weather.temp_c)}°C con capa ligera para la tarde."
    elif payload.weather.warm_day:
        reason = f"Combinación fresca para {round(payload.weather.temp_c)}°C y estilo {payload.mood}."
    else:
        reason = f"Propuesta {payload.mood} balanceando tus prendas con menos uso."

    return {
        "equipped": equipped,
        "style_label": payload.mood,
        "reason": reason,
        "respecting_locks": sorted(locked),
    }
