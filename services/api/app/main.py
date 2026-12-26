from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import analytics, avatar, photos, recommendations, weather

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


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": settings.app_name, "version": settings.app_version, "ai_provider": settings.ai_provider}
