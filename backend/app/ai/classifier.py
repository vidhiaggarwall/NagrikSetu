"""Isolated AI image classification service for civic issue suggestions.

Supports:
  1. Google Gemini Vision (free tier via GEMINI_API_KEY from aistudio.google.com)
  2. Hugging Face Inference API (via HF_API_TOKEN)

Never fabricates predictions or confidence scores when unconfigured or when
inference fails.
"""

import base64
from dataclasses import dataclass
from io import BytesIO
import json
import httpx
from PIL import Image, UnidentifiedImageError

from app.core.config import get_settings

CIVIC_CATEGORIES = (
    "Road damage and potholes",
    "Garbage and sanitation",
    "Water leakage",
    "Streetlight problems",
    "Drainage and waterlogging",
    "Public safety",
    "Other",
)

LABEL_CATEGORY_KEYWORDS: list[tuple[tuple[str, ...], str]] = [
    (("lamp", "streetlight", "traffic light", "wire", "electric"), "Streetlight problems"),
    (("pothole", "asphalt", "road", "pavement", "manhole", "crater"), "Road damage and potholes"),
    (("garbage", "trash", "rubbish", "waste", "dump", "litter", "landfill", "bin"), "Garbage and sanitation"),
    (("flood", "puddle", "drain", "sewer", "waterlog", "swamp"), "Drainage and waterlogging"),
    (("leak", "pipe", "faucet", "hydrant", "water"), "Water leakage"),
    (("fire", "hazard", "collapse", "tree", "accident", "danger", "smoke"), "Public safety"),
]

UNCERTAINTY_THRESHOLD = 0.35


@dataclass
class AIClassificationResult:
    status: str  # "predicted" | "uncertain" | "unconfigured" | "unavailable" | "invalid_image"
    suggested_category: str | None
    confidence: float | None
    raw_label: str | None
    model_id: str
    message: str


def preprocess_image_for_vision(raw_bytes: bytes) -> bytes:
    """Validate, convert to RGB, and resize image to 224x224 JPEG for vision models."""
    img = Image.open(BytesIO(raw_bytes))
    img = img.convert("RGB").resize((224, 224))
    out = BytesIO()
    img.save(out, format="JPEG", quality=88)
    return out.getvalue()


def map_label_to_civic_category(label: str) -> str:
    """Map a pretrained vision model label to a NagrikSetu complaint category."""
    lower = label.lower()
    for keywords, category in LABEL_CATEGORY_KEYWORDS:
        if any(kw in lower for kw in keywords):
            return category
    return "Other"


async def _classify_with_gemini(processed_bytes: bytes, api_key: str, model_id: str) -> AIClassificationResult:
    """Classify civic issue image using Google Gemini Vision API."""
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_id}:generateContent?key={api_key}"
    b64 = base64.b64encode(processed_bytes).decode("ascii")
    prompt = (
        "You are a civic issue classifier. Classify this photo into EXACTLY ONE of these categories: "
        f"{', '.join(CIVIC_CATEGORIES)}. "
        "Respond strictly as JSON with keys: "
        '{"category": "<one of the allowed categories>", "confidence": <0.0 to 1.0>, "observation": "<short 4-8 word description>"}.'
    )
    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt},
                    {"inline_data": {"mime_type": "image/jpeg", "data": b64}},
                ]
            }
        ],
        "generationConfig": {
            "response_mime_type": "application/json",
            "temperature": 0.1,
        },
    }

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(url, json=payload)
        if resp.status_code != 200:
            return AIClassificationResult(
                status="unavailable",
                suggested_category=None,
                confidence=None,
                raw_label=None,
                model_id=model_id,
                message=f"Gemini Vision API returned HTTP {resp.status_code}. Please select a category manually.",
            )
        data = resp.json()
        text = data["candidates"][0]["content"]["parts"][0]["text"]
        parsed = json.loads(text)
        category = parsed.get("category", "Other")
        if category not in CIVIC_CATEGORIES:
            category = "Other"
        score = float(parsed.get("confidence", 0.0))
        obs = str(parsed.get("observation", ""))

        if score < UNCERTAINTY_THRESHOLD:
            return AIClassificationResult(
                status="uncertain",
                suggested_category="Other",
                confidence=round(score, 3),
                raw_label=obs or None,
                model_id=model_id,
                message="Prediction confidence is low. Please verify and select the category manually.",
            )

        return AIClassificationResult(
            status="predicted",
            suggested_category=category,
            confidence=round(min(max(score, 0.0), 1.0), 3),
            raw_label=obs or None,
            model_id=model_id,
            message=f"Suggested '{category}' ({obs}). Please confirm or change.",
        )
    except (httpx.HTTPError, KeyError, IndexError, ValueError, TypeError):
        return AIClassificationResult(
            status="unavailable",
            suggested_category=None,
            confidence=None,
            raw_label=None,
            model_id=model_id,
            message="Gemini Vision request failed. Please select a category manually.",
        )


async def _classify_with_huggingface(processed_bytes: bytes, token: str, model_id: str) -> AIClassificationResult:
    """Classify civic issue image using Hugging Face Inference API."""
    url = f"https://router.huggingface.co/hf-inference/models/{model_id}"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "image/jpeg",
    }

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(url, headers=headers, content=processed_bytes)
        if resp.status_code == 402:
            return AIClassificationResult(
                status="unavailable",
                suggested_category=None,
                confidence=None,
                raw_label=None,
                model_id=model_id,
                message=(
                    "Hugging Face Inference Providers credits are exhausted for this token (HTTP 402). "
                    "Add a free GEMINI_API_KEY in backend/.env or select a category manually."
                ),
            )
        if resp.status_code == 401:
            return AIClassificationResult(
                status="unavailable",
                suggested_category=None,
                confidence=None,
                raw_label=None,
                model_id=model_id,
                message="Invalid HF_API_TOKEN (HTTP 401). Please check backend/.env or select a category manually.",
            )
        if resp.status_code == 503:
            return AIClassificationResult(
                status="unavailable",
                suggested_category=None,
                confidence=None,
                raw_label=None,
                model_id=model_id,
                message="Hugging Face model is warming up (HTTP 503). Please retry in 15 seconds.",
            )
        if resp.status_code != 200:
            return AIClassificationResult(
                status="unavailable",
                suggested_category=None,
                confidence=None,
                raw_label=None,
                model_id=model_id,
                message=f"AI inference service returned HTTP {resp.status_code}. Please select a category manually.",
            )
        predictions = resp.json()
    except (httpx.HTTPError, ValueError):
        return AIClassificationResult(
            status="unavailable",
            suggested_category=None,
            confidence=None,
            raw_label=None,
            model_id=model_id,
            message="AI inference request failed. Please select a category manually.",
        )

    if not isinstance(predictions, list) or not predictions:
        return AIClassificationResult(
            status="uncertain",
            suggested_category="Other",
            confidence=None,
            raw_label=None,
            model_id=model_id,
            message="Model returned no confident predictions. Please choose the category manually.",
        )

    top = predictions[0]
    raw_label = str(top.get("label", ""))
    score = float(top.get("score", 0.0))

    if score < UNCERTAINTY_THRESHOLD:
        return AIClassificationResult(
            status="uncertain",
            suggested_category="Other",
            confidence=round(score, 3),
            raw_label=raw_label,
            model_id=model_id,
            message="Prediction confidence is low. Please verify and select the category manually.",
        )

    mapped_category = map_label_to_civic_category(raw_label)
    return AIClassificationResult(
        status="predicted",
        suggested_category=mapped_category,
        confidence=round(score, 3),
        raw_label=raw_label,
        model_id=model_id,
        message=f"Suggested '{mapped_category}' based on visual match ({raw_label}). Please confirm or change.",
    )


async def classify_civic_image(raw_bytes: bytes) -> AIClassificationResult:
    """Classify an uploaded civic image using the configured pretrained model."""
    settings = get_settings()

    try:
        processed_bytes = preprocess_image_for_vision(raw_bytes)
    except (UnidentifiedImageError, OSError):
        return AIClassificationResult(
            status="invalid_image",
            suggested_category=None,
            confidence=None,
            raw_label=None,
            model_id=settings.ai_model_id,
            message="Unable to decode image for classification.",
        )

    if settings.gemini_api_key.strip():
        return await _classify_with_gemini(
            processed_bytes,
            settings.gemini_api_key.strip(),
            settings.gemini_model_id,
        )

    if settings.hf_api_token.strip():
        return await _classify_with_huggingface(
            processed_bytes,
            settings.hf_api_token.strip(),
            settings.ai_model_id,
        )

    return AIClassificationResult(
        status="unconfigured",
        suggested_category=None,
        confidence=None,
        raw_label=None,
        model_id=settings.ai_model_id,
        message=(
            "AI image inference is not configured (set GEMINI_API_KEY or HF_API_TOKEN in backend/.env). "
            "Please select the issue category manually."
        ),
    )
