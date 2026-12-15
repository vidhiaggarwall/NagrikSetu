"""Validated, EXIF-stripped image upload utilities."""

from io import BytesIO
from pathlib import Path
import uuid
from fastapi import HTTPException, UploadFile, status
from PIL import Image, UnidentifiedImageError

from app.core.config import get_settings

ALLOWED_FORMATS = {"JPEG": ".jpg", "PNG": ".png", "WEBP": ".webp"}


async def validate_and_save_image(file: UploadFile) -> str:
    """Validate image signature, strip EXIF/metadata via Pillow re-encoding, and save safely."""
    settings = get_settings()
    max_bytes = settings.max_upload_size_mb * 1024 * 1024

    content = await file.read()
    if not content:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded image file is empty.")

    if len(content) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail=f"Image exceeds maximum allowed size of {settings.max_upload_size_mb} MB.",
        )

    try:
        with Image.open(BytesIO(content)) as probe:
            probe.verify()
            detected_format = (probe.format or "").upper()
    except (UnidentifiedImageError, OSError):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image file. Only JPEG, PNG, and WebP images are supported.",
        )

    if detected_format not in ALLOWED_FORMATS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported image format. Only JPEG, PNG, and WebP are allowed.",
        )

    # Re-encode through Pillow to strip EXIF GPS/camera metadata and neutralize polyglot payloads
    clean_buf = BytesIO()
    with Image.open(BytesIO(content)) as img:
        if detected_format == "JPEG" and img.mode != "RGB":
            img = img.convert("RGB")
        elif detected_format in ("PNG", "WEBP") and img.mode not in ("RGB", "RGBA"):
            img = img.convert("RGBA")
        img.save(clean_buf, format=detected_format)

    ext = ALLOWED_FORMATS[detected_format]
    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)

    filename = f"{uuid.uuid4().hex}{ext}"
    dest = upload_dir / filename
    dest.write_bytes(clean_buf.getvalue())

    return f"/uploads/{filename}"
