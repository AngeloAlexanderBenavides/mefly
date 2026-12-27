from __future__ import annotations

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import JSONResponse

from app.services.ai_tryoff import AIExtractionError, AIProviderBusyError
from app.services.extractor import get_extractor
from app.services.queue_manager import QueueFullError, photo_queue

router = APIRouter(prefix="/photos", tags=["photos"])

MAX_BYTES = 10 * 1024 * 1024  # 10 MB
ALLOWED_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/jpg",
    "image/pjpeg",
    "image/heic",
    "image/heif",
    "application/octet-stream",
}


@router.get("/queue-status")
async def get_queue_status() -> dict:
    """Return live AI extraction queue occupancy and estimated wait time."""
    return photo_queue.status()


@router.post("/analyze")
async def analyze_photo(
    file: UploadFile = File(...),
    mode: str = Form("outfit"),
    slot: str = Form("torso"),
):
    """Validate an uploaded photo, wait in the FIFO queue, and return garment cutouts."""
    content_type = (file.content_type or "").lower()
    if content_type and content_type not in ALLOWED_TYPES and not content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail=f"Formato no soportado ({content_type}). Usa JPG, PNG o WebP.",
        )

    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="La imagen está vacía.")
    if len(raw) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="La imagen supera el límite de 10 MB.")

    try:
        extractor = get_extractor()
        norm_mode = "single" if mode == "single" else "outfit"
        async with photo_queue.slot() as ticket:
            result = await extractor.analyze(raw, file.filename or "outfit.jpg", mode=norm_mode, slot=slot)
            result["queue_meta"] = ticket
            return result
    except QueueFullError as exc:
        return JSONResponse(
            status_code=429,
            headers={"Retry-After": str(exc.retry_after_seconds)},
            content={
                "code": "queue_full",
                "queue_position": exc.queue_position,
                "retry_after_seconds": exc.retry_after_seconds,
                "message": exc.message,
            },
        )
    except AIProviderBusyError as exc:
        return JSONResponse(
            status_code=429,
            headers={"Retry-After": str(exc.retry_after_seconds)},
            content={
                "code": "ai_busy",
                "queue_position": photo_queue.queued_jobs + 1,
                "retry_after_seconds": exc.retry_after_seconds,
                "message": exc.message,
            },
        )
    except AIExtractionError as exc:
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "code": exc.code,
                "message": exc.message,
            },
        )
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"No se pudo procesar la imagen: {exc}") from exc
