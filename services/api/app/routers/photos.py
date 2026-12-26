from __future__ import annotations

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.services.extractor import get_extractor

router = APIRouter(prefix="/photos", tags=["photos"])

MAX_BYTES = 10 * 1024 * 1024  # 10 MB
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/jpg"}


@router.post("/analyze")
async def analyze_photo(
    file: UploadFile = File(...),
    mode: str = Form("outfit"),
    slot: str = Form("torso"),
) -> dict:
    """Validate an uploaded photo and return editable garment candidates with PNG cutouts."""
    content_type = (file.content_type or "").lower()
    if content_type and content_type not in ALLOWED_TYPES:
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
        return await extractor.analyze(raw, file.filename or "outfit.jpg", mode=norm_mode, slot=slot)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"No se pudo procesar la imagen: {exc}") from exc
