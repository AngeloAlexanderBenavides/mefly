from __future__ import annotations

from typing import Any

import httpx

from app.config import settings


def is_supabase_configured() -> bool:
    return bool(settings.supabase_url and settings.supabase_service_role_key)


def supabase_base_url() -> str:
    return settings.supabase_url.rstrip("/")


def supabase_headers(prefer: str | None = None) -> dict[str, str]:
    headers = {
        "apikey": settings.supabase_service_role_key,
        "Authorization": f"Bearer {settings.supabase_service_role_key}",
        "Content-Type": "application/json",
    }
    if prefer:
        headers["Prefer"] = prefer
    return headers


async def rest_select(
    client: httpx.AsyncClient,
    table: str,
    params: dict[str, str],
) -> list[dict[str, Any]]:
    if not is_supabase_configured():
        return []
    url = f"{supabase_base_url()}/rest/v1/{table}"
    resp = await client.get(url, headers=supabase_headers(), params=params)
    if resp.status_code != 200:
        return []
    data = resp.json()
    return data if isinstance(data, list) else []


async def rest_insert(
    table: str,
    payload: dict[str, Any],
    *,
    upsert: bool = False,
    timeout: float = 4.0,
) -> bool:
    if not is_supabase_configured():
        return False
    url = f"{supabase_base_url()}/rest/v1/{table}"
    prefer = "resolution=merge-duplicates,return=minimal" if upsert else "return=minimal"
    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            resp = await client.post(url, headers=supabase_headers(prefer), json=payload)
            return 200 <= resp.status_code < 300
    except Exception:
        # Telemetry forwarding must never fail the user request
        return False


async def storage_sign_batch(
    client: httpx.AsyncClient,
    bucket: str,
    paths: list[str],
    *,
    expires_in: int = 900,
) -> dict[str, str]:
    if not is_supabase_configured() or not paths:
        return {}
    base = supabase_base_url()
    resp = await client.post(
        f"{base}/storage/v1/object/sign/{bucket}",
        headers=supabase_headers(),
        json={"expiresIn": expires_in, "paths": paths},
    )
    if resp.status_code != 200:
        return {}
    data = resp.json()
    signed_map: dict[str, str] = {}
    if isinstance(data, list):
        for entry in data:
            path = entry.get("path")
            signed_url = entry.get("signedURL")
            if path and signed_url:
                signed_map[path] = f"{base}/storage/v1{signed_url}"
    return signed_map
