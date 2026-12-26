from __future__ import annotations

from datetime import date, timedelta
from typing import Any

import httpx
from fastapi import APIRouter, Query

from app.config import settings

router = APIRouter(prefix="/weather", tags=["weather"])

# WMO weather code mapping -> icon, Spanish label, rain risk
WMO_MAP: dict[int, tuple[str, str, bool]] = {
    0: ("☀", "Despejado", False),
    1: ("🌤", "Mayormente soleado", False),
    2: ("⛅", "Parcialmente nublado", False),
    3: ("☁", "Nublado", False),
    45: ("☁", "Neblina", False),
    48: ("☁", "Neblina fría", False),
    51: ("🌦", "Llovizna ligera", True),
    53: ("🌦", "Llovizna", True),
    55: ("🌧", "Llovizna densa", True),
    61: ("🌧", "Lluvia ligera", True),
    63: ("🌧", "Lluvia moderada", True),
    65: ("🌧", "Lluvia fuerte", True),
    80: ("🌦", "Chubascos leves", True),
    81: ("🌧", "Chubascos", True),
    82: ("⛈", "Chubascos fuertes", True),
    95: ("⛈", "Tormenta eléctrica", True),
}


def _describe_wmo(code: int | None) -> tuple[str, str, bool]:
    if code is None:
        return ("⛅", "Templado", False)
    return WMO_MAP.get(code, ("⛅", "Variable", code >= 51))


def _build_whisper(temp_c: float, rain_risk: bool, wind_kmh: float) -> str:
    if rain_risk:
        return "Lluvia en el radar · prioriza abrigo y calzado cerrado"
    if temp_c <= 14:
        return "Día frío · suma abrigo o chaqueta cálida"
    if temp_c <= 20:
        return "Tarde fresca · ideal con capa ligera"
    if wind_kmh >= 22:
        return "Día con brisa · lleva una capa liviana"
    if temp_c >= 26:
        return "Calor suave · elige prendas frescas y claras"
    return "Clima ideal · perfecto para looks neutros"


def _fallback_weather(city: str, lat: float, lon: float) -> dict[str, Any]:
    today = date.today()
    days = []
    sample = [(22, 13, 1), (20, 12, 2), (18, 12, 61), (21, 13, 0), (23, 14, 1)]
    for idx, (hi, lo, code) in enumerate(sample):
        icon, label, rain = _describe_wmo(code)
        days.append(
            {
                "date": (today + timedelta(days=idx)).isoformat(),
                "temp_max": hi,
                "temp_min": lo,
                "weather_code": code,
                "icon": icon,
                "condition": label,
                "rain_risk": rain,
            }
        )
    return {
        "city": city,
        "latitude": lat,
        "longitude": lon,
        "source": "fallback",
        "current": {
            "temp_c": 22,
            "feels_like_c": 21,
            "wind_kmh": 11,
            "weather_code": 1,
            "icon": "☀",
            "condition": "Soleado",
        },
        "flags": {
            "needs_outerwear": True,
            "rain_risk": False,
            "warm_day": False,
        },
        "whisper": _build_whisper(22, False, 11),
        "daily": days,
    }


@router.get("")
async def get_weather(
    lat: float = Query(default=4.711, ge=-90, le=90),
    lon: float = Query(default=-74.0721, ge=-180, le=180),
    city: str = Query(default="Bogotá", max_length=80),
) -> dict[str, Any]:
    """Fetch real-time weather from Open-Meteo with stylist guidance."""
    url = "https://api.open-meteo.com/v1/forecast"
    params = {
        "latitude": lat,
        "longitude": lon,
        "current": "temperature_2m,apparent_temperature,weather_code,wind_speed_10m",
        "daily": "temperature_2m_max,temperature_2m_min,weather_code",
        "timezone": "auto",
        "forecast_days": 5,
    }

    try:
        async with httpx.AsyncClient(timeout=settings.weather_timeout_seconds) as client:
            resp = await client.get(url, params=params)
            resp.raise_for_status()
            data = resp.json()
    except Exception:
        return _fallback_weather(city, lat, lon)

    current = data.get("current", {})
    temp_c = round(float(current.get("temperature_2m", 21)))
    feels_like_c = round(float(current.get("apparent_temperature", temp_c)))
    wind_kmh = round(float(current.get("wind_speed_10m", 0)))
    code = current.get("weather_code")
    icon, condition, rain_risk = _describe_wmo(code)

    daily_raw = data.get("daily", {})
    dates = daily_raw.get("time", [])
    maxes = daily_raw.get("temperature_2m_max", [])
    mins = daily_raw.get("temperature_2m_min", [])
    codes = daily_raw.get("weather_code", [])

    daily = []
    for i, d_str in enumerate(dates):
        d_code = codes[i] if i < len(codes) else None
        d_icon, d_label, d_rain = _describe_wmo(d_code)
        daily.append(
            {
                "date": d_str,
                "temp_max": round(float(maxes[i])) if i < len(maxes) else temp_c,
                "temp_min": round(float(mins[i])) if i < len(mins) else temp_c - 6,
                "weather_code": d_code,
                "icon": d_icon,
                "condition": d_label,
                "rain_risk": d_rain,
            }
        )

    return {
        "city": city,
        "latitude": lat,
        "longitude": lon,
        "source": "open-meteo",
        "current": {
            "temp_c": temp_c,
            "feels_like_c": feels_like_c,
            "wind_kmh": wind_kmh,
            "weather_code": code,
            "icon": icon,
            "condition": condition,
        },
        "flags": {
            "needs_outerwear": temp_c <= 21 or rain_risk,
            "rain_risk": rain_risk,
            "warm_day": temp_c >= 25 and not rain_risk,
        },
        "whisper": _build_whisper(temp_c, rain_risk, wind_kmh),
        "daily": daily,
    }
