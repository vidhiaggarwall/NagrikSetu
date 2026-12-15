"""AI issue classification API endpoint."""

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from pydantic import BaseModel

from app.ai.classifier import classify_civic_image
from app.core.config import get_settings
from app.core.deps import get_current_user
from app.models.user import User

router = APIRouter(prefix="/ai")


class AIClassifyResponse(BaseModel):
    status: str
    suggested_category: str | None
    confidence: float | None
    raw_label: str | None
    model_id: str
    message: str


@router.post("/classify-image", response_model=AIClassifyResponse)
async def classify_image(
    image: UploadFile = File(...),
    _current_user: User = Depends(get_current_user),
) -> AIClassifyResponse:
    """Analyse an uploaded image and return an advisory civic category suggestion."""
    settings = get_settings()
    raw = await image.read()
    if not raw:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded image is empty.")
    if len(raw) > settings.max_upload_size_mb * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail=f"Image exceeds maximum size of {settings.max_upload_size_mb} MB.",
        )

    result = await classify_civic_image(raw)
    return AIClassifyResponse(
        status=result.status,
        suggested_category=result.suggested_category,
        confidence=result.confidence,
        raw_label=result.raw_label,
        model_id=result.model_id,
        message=result.message,
    )
