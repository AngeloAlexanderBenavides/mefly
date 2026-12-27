from __future__ import annotations

import re
from typing import Any

import httpx
from fastapi import APIRouter, HTTPException

from app.config import settings

router = APIRouter(prefix="/profiles", tags=["profiles"])

SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9-]{1,48}$")


def _headers() -> dict[str, str]:
    return {
        "apikey": settings.supabase_service_role_key,
        "Authorization": f"Bearer {settings.supabase_service_role_key}",
        "Content-Type": "application/json",
    }


@router.get("/public/{slug}")
async def get_public_profile(slug: str) -> dict[str, Any]:
    clean_slug = slug.strip().lower()
    if not SLUG_RE.match(clean_slug):
        raise HTTPException(status_code=404, detail="Perfil no encontrado")
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise HTTPException(status_code=404, detail="Perfil no encontrado")

    base = settings.supabase_url.rstrip("/")
    headers = _headers()

    async with httpx.AsyncClient(timeout=8.0) as client:
        prof_resp = await client.get(
            f"{base}/rest/v1/profiles",
            headers=headers,
            params={
                "select": "id,display_name,first_name,public_slug,archetype,occupation,city_name,country,is_public_profile,avatar_path",
                "public_slug": f"ilike.{clean_slug}",
                "limit": "1",
            },
        )
        if prof_resp.status_code != 200:
            raise HTTPException(status_code=404, detail="Perfil no encontrado")
        rows = prof_resp.json()
        if not rows:
            raise HTTPException(status_code=404, detail="Perfil no encontrado")
        prof = rows[0]

        if not prof.get("is_public_profile", True):
            return {
                "found": True,
                "is_public": False,
                "public_slug": prof.get("public_slug") or clean_slug,
                "display_name": prof.get("first_name") or prof.get("display_name") or "Perfil privado",
            }

        user_id = prof["id"]

        g_resp = await client.get(
            f"{base}/rest/v1/garments",
            headers=headers,
            params={
                "select": "id,name,category,slot,color,color_hex,svg_key,storage_path",
                "user_id": f"eq.{user_id}",
                "is_active": "eq.true",
                "order": "created_at.desc",
            },
        )
        garments = g_resp.json() if g_resp.status_code == 200 else []
        g_by_id = {g["id"]: g for g in garments if isinstance(g, dict) and g.get("id")}

        o_resp = await client.get(
            f"{base}/rest/v1/outfits",
            headers=headers,
            params={
                "select": "id,title,style_label,created_at,outfit_garments(garment_id)",
                "user_id": f"eq.{user_id}",
                "order": "created_at.desc",
                "limit": "6",
            },
        )
        outfits_raw = o_resp.json() if o_resp.status_code == 200 else []

        w_resp = await client.get(
            f"{base}/rest/v1/wear_logs",
            headers=headers,
            params={
                "select": "worn_on",
                "user_id": f"eq.{user_id}",
            },
        )
        wear_rows = w_resp.json() if w_resp.status_code == 200 else []

        # Collect unique storage paths to batch-sign (avatar + garment cutouts in showcased outfits)
        paths_to_sign: list[str] = []
        seen_paths: set[str] = set()

        avatar_path = prof.get("avatar_path")
        if avatar_path and isinstance(avatar_path, str):
            paths_to_sign.append(avatar_path)
            seen_paths.add(avatar_path)

        for o in outfits_raw:
            for og in (o.get("outfit_garments") or [])[:4]:
                g = g_by_id.get(og.get("garment_id"))
                sp = g.get("storage_path") if g else None
                if sp and isinstance(sp, str) and sp not in seen_paths:
                    paths_to_sign.append(sp)
                    seen_paths.add(sp)

        # Fallback showcase if user has garments but no saved outfits yet
        fallback_items = []
        if not outfits_raw and garments:
            fallback_items = garments[:4]
            for g in fallback_items:
                sp = g.get("storage_path")
                if sp and isinstance(sp, str) and sp not in seen_paths:
                    paths_to_sign.append(sp)
                    seen_paths.add(sp)

        signed_map: dict[str, str] = {}
        if paths_to_sign:
            sign_resp = await client.post(
                f"{base}/storage/v1/object/sign/wardrobe",
                headers=headers,
                json={"expiresIn": 900, "paths": paths_to_sign},
            )
            if sign_resp.status_code == 200:
                sign_data = sign_resp.json()
                if isinstance(sign_data, list):
                    for entry in sign_data:
                        p = entry.get("path")
                        su = entry.get("signedURL")
                        if p and su:
                            signed_map[p] = f"{base}/storage/v1{su}"

        def map_item(g: dict[str, Any]) -> dict[str, Any]:
            sp = g.get("storage_path")
            return {
                "id": g["id"],
                "name": g.get("name") or "Prenda",
                "slot": g.get("slot") or "torso",
                "svg_key": g.get("svg_key") or "top_white",
                "color": g.get("color") or "",
                "color_hex": g.get("color_hex") or "#D8CCBC",
                "image_url": signed_map.get(sp) if sp else None,
            }

        public_outfits = []
        for o in outfits_raw:
            items = []
            for og in (o.get("outfit_garments") or [])[:4]:
                g = g_by_id.get(og.get("garment_id"))
                if g:
                    items.append(map_item(g))
            public_outfits.append(
                {
                    "id": o["id"],
                    "title": o.get("title") or "Look",
                    "style_label": o.get("style_label") or prof.get("archetype") or "Casual Chic",
                    "items": items,
                }
            )

        if not public_outfits and fallback_items:
            public_outfits.append(
                {
                    "id": "featured-look",
                    "title": "Look destacado",
                    "style_label": prof.get("archetype") or "Casual Chic",
                    "items": [map_item(g) for g in fallback_items],
                }
            )

        return {
            "found": True,
            "is_public": True,
            "display_name": prof.get("first_name") or prof.get("display_name") or "Estilo",
            "first_name": prof.get("first_name") or prof.get("display_name") or "Estilo",
            "public_slug": prof.get("public_slug") or clean_slug,
            "archetype": prof.get("archetype") or "Casual Chic",
            "occupation": prof.get("occupation"),
            "city_name": prof.get("city_name") or "",
            "country": prof.get("country") or "",
            "avatar_url": signed_map.get(avatar_path) if avatar_path else None,
            "stats": {
                "garments": len(garments),
                "outfits": len(outfits_raw) if outfits_raw else len(public_outfits),
                "ootd_days": len(wear_rows),
            },
            "outfits": public_outfits,
        }
