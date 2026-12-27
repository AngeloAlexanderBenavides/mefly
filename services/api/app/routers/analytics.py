from __future__ import annotations

import json
import os
import tempfile
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import httpx
from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.config import settings

router = APIRouter(prefix="/analytics", tags=["analytics"])
activity_router = APIRouter(prefix="/activity", tags=["activity"])


def _resolve_analytics_dir() -> Path:
    if os.environ.get("VERCEL"):
        target = Path(tempfile.gettempdir()) / "mefly-analytics"
        target.mkdir(parents=True, exist_ok=True)
        return target
    local_target = Path(__file__).resolve().parents[2] / ".cache" / "analytics"
    try:
        local_target.mkdir(parents=True, exist_ok=True)
        return local_target
    except OSError:
        fallback = Path(tempfile.gettempdir()) / "mefly-analytics"
        fallback.mkdir(parents=True, exist_ok=True)
        return fallback


ANALYTICS_DIR = _resolve_analytics_dir()
EVENTS_FILE = ANALYTICS_DIR / "events.jsonl"
PROFILES_FILE = ANALYTICS_DIR / "profiles.json"


class AnalyticsEventIn(BaseModel):
    anon_id: str = Field(..., min_length=1, max_length=128)
    event_name: str = Field(..., min_length=1, max_length=80)
    platform: str = Field(default="web", max_length=24)
    user_id: str | None = Field(default=None, max_length=128)
    props: dict[str, Any] = Field(default_factory=dict)


class OnboardingProfileIn(BaseModel):
    anon_id: str = Field(..., min_length=1, max_length=128)
    user_id: str | None = Field(default=None, max_length=128)
    country: str | None = Field(default=None, max_length=80)
    city: str | None = Field(default=None, max_length=80)
    archetype: str | None = Field(default=None, max_length=60)
    occupation: str | None = Field(default=None, max_length=80)
    dress_code: str | None = Field(default=None, max_length=60)
    context_tags: list[str] = Field(default_factory=list)
    referral_source: str | None = Field(default=None, max_length=80)


def _read_events() -> list[dict[str, Any]]:
    if not EVENTS_FILE.exists():
        return []
    events: list[dict[str, Any]] = []
    for line in EVENTS_FILE.read_text(encoding="utf-8", errors="ignore").splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            events.append(json.loads(line))
        except json.JSONDecodeError:
            continue
    return events


def _read_profiles() -> dict[str, dict[str, Any]]:
    if not PROFILES_FILE.exists():
        return {}
    try:
        data = json.loads(PROFILES_FILE.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (json.JSONDecodeError, OSError):
        return {}


async def _forward_to_supabase(table: str, payload: dict[str, Any], upsert: bool = False) -> None:
    if not settings.supabase_url or not settings.supabase_service_role_key:
        return
    base = settings.supabase_url.rstrip("/")
    url = f"{base}/rest/v1/{table}"
    headers = {
        "apikey": settings.supabase_service_role_key,
        "Authorization": f"Bearer {settings.supabase_service_role_key}",
        "Content-Type": "application/json",
    }
    if upsert:
        headers["Prefer"] = "resolution=merge-duplicates,return=minimal"
    else:
        headers["Prefer"] = "return=minimal"
    try:
        async with httpx.AsyncClient(timeout=4.0) as client:
            await client.post(url, headers=headers, json=payload)
    except Exception:
        # Telemetry forwarding must never fail the user request
        pass


@router.post("/event")
async def record_event(event: AnalyticsEventIn) -> dict[str, Any]:
    record = {
        "anon_id": event.anon_id.strip(),
        "user_id": event.user_id,
        "event_name": event.event_name.strip(),
        "platform": event.platform.strip(),
        "props": event.props,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    with EVENTS_FILE.open("a", encoding="utf-8") as f:
        f.write(json.dumps(record, ensure_ascii=False) + "\n")

    await _forward_to_supabase(
        "analytics_events",
        {
            "anon_id": record["anon_id"],
            "user_id": record["user_id"],
            "event_name": record["event_name"],
            "platform": record["platform"],
            "props": record["props"],
        },
        upsert=False,
    )
    return {"ok": True}


@router.post("/profile")
async def upsert_onboarding_profile(profile: OnboardingProfileIn) -> dict[str, Any]:
    anon_id = profile.anon_id.strip()
    now_iso = datetime.now(timezone.utc).isoformat()
    record = {
        "anon_id": anon_id,
        "user_id": profile.user_id,
        "country": profile.country,
        "city": profile.city,
        "archetype": profile.archetype,
        "occupation": profile.occupation,
        "dress_code": profile.dress_code,
        "context_tags": profile.context_tags,
        "referral_source": profile.referral_source,
        "updated_at": now_iso,
    }

    profiles = _read_profiles()
    existing = profiles.get(anon_id, {})
    record["created_at"] = existing.get("created_at", now_iso)
    profiles[anon_id] = record
    PROFILES_FILE.write_text(json.dumps(profiles, ensure_ascii=False, indent=2), encoding="utf-8")

    await _forward_to_supabase("onboarding_responses", record, upsert=True)
    return {"ok": True}


@router.get("/summary")
async def analytics_summary() -> dict[str, Any]:
    events = _read_events()
    profiles = _read_profiles()

    unique_visitors = {e.get("anon_id") for e in events if e.get("anon_id")} | set(profiles.keys())
    event_counts: Counter[str] = Counter()
    onboarding_steps: Counter[str] = Counter()

    for e in events:
        name = str(e.get("event_name") or "")
        if name:
            event_counts[name] += 1
        if name == "onboarding_step_viewed":
            props = e.get("props") or {}
            step = props.get("step")
            step_name = props.get("step_name")
            if step is not None:
                key = f"{step}_{step_name}" if step_name else str(step)
                onboarding_steps[key] += 1

    by_country: Counter[str] = Counter()
    by_archetype: Counter[str] = Counter()
    by_occupation: Counter[str] = Counter()
    by_referral: Counter[str] = Counter()
    by_context_tag: Counter[str] = Counter()

    for p in profiles.values():
        if p.get("country"):
            by_country[str(p["country"])] += 1
        if p.get("archetype"):
            by_archetype[str(p["archetype"])] += 1
        if p.get("occupation"):
            by_occupation[str(p["occupation"])] += 1
        if p.get("referral_source"):
            by_referral[str(p["referral_source"])] += 1
        for tag in p.get("context_tags") or []:
            by_context_tag[str(tag)] += 1

    return {
        "unique_visitors": len(unique_visitors),
        "total_events": len(events),
        "total_profiles": len(profiles),
        "funnel": {
            "events": dict(event_counts),
            "onboarding_steps": dict(sorted(onboarding_steps.items())),
        },
        "by_country": dict(by_country.most_common()),
        "by_archetype": dict(by_archetype.most_common()),
        "by_occupation": dict(by_occupation.most_common()),
        "by_referral": dict(by_referral.most_common()),
        "by_context_tag": dict(by_context_tag.most_common()),
        "supabase_forwarding": bool(settings.supabase_url and settings.supabase_service_role_key),
    }


@activity_router.post("/step")
async def record_activity_step(event: AnalyticsEventIn) -> dict[str, Any]:
    """Ad-blocker-safe alias for recording app funnel events."""
    return await record_event(event)


@activity_router.post("/profile")
async def upsert_activity_profile(profile: OnboardingProfileIn) -> dict[str, Any]:
    """Ad-blocker-safe alias for saving onboarding preferences."""
    return await upsert_onboarding_profile(profile)
