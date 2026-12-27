from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import analytics, avatar, photos, profiles, recommendations, weather

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Backend ligero para me Fly: clima en tiempo real, recomendaciones y análisis de fotos.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(weather.router, prefix="/api")
app.include_router(recommendations.router, prefix="/api")
app.include_router(photos.router, prefix="/api")
app.include_router(avatar.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(analytics.activity_router, prefix="/api")
app.include_router(profiles.router, prefix="/api")


@app.get("/health")
async def health() -> dict[str, str | bool]:
    vision_ready = bool(settings.gemini_api_key)
    tryoff_ready = bool(settings.gemini_api_key and settings.cf_account_id and settings.cf_api_token)
    return {
        "status": "ok",
        "service": settings.app_name,
        "version": settings.app_version,
        "ai_provider": settings.ai_provider,
        "vision_ready": vision_ready,
        "tryoff_ready": tryoff_ready,
    }
