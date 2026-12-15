"""AI classification service and admin analytics tests."""

from io import BytesIO
from PIL import Image

from app.ai.classifier import map_label_to_civic_category
from app.core.config import get_settings


def _make_png_bytes() -> bytes:
    buf = BytesIO()
    Image.new("RGB", (128, 128), color=(90, 60, 120)).save(buf, format="PNG")
    return buf.getvalue()


def test_ai_label_mapping() -> None:
    assert map_label_to_civic_category("asphalt pothole") == "Road damage and potholes"
    assert map_label_to_civic_category("garbage dump") == "Garbage and sanitation"
    assert map_label_to_civic_category("street lamp") == "Streetlight problems"
    assert map_label_to_civic_category("golden retriever") == "Other"


def test_ai_classify_unconfigured_honesty(client, monkeypatch) -> None:
    monkeypatch.setenv("HF_API_TOKEN", "")
    monkeypatch.setenv("GEMINI_API_KEY", "")
    get_settings.cache_clear()
    try:
        reg = client.post(
            "/api/v1/auth/register",
            json={
                "full_name": "AI Tester",
                "email": "aitest@example.com",
                "password": "Password123!",
                "confirm_password": "Password123!",
            },
        )
        token = reg.json()["access_token"]

        res = client.post(
            "/api/v1/ai/classify-image",
            headers={"Authorization": f"Bearer {token}"},
            files={"image": ("sample.png", _make_png_bytes(), "image/png")},
        )
        assert res.status_code == 200
        data = res.json()
        # Without HF_API_TOKEN or GEMINI_API_KEY configured, it must honestly report unconfigured
        assert data["status"] == "unconfigured"
        assert data["confidence"] is None
        assert data["suggested_category"] is None
    finally:
        get_settings.cache_clear()


def test_admin_analytics_endpoint(client) -> None:
    settings = get_settings()
    admin_res = client.post(
        "/api/v1/auth/admin/login",
        json={
            "email": settings.admin_bootstrap_email,
            "password": settings.admin_bootstrap_password,
        },
    )
    admin_token = admin_res.json()["access_token"]

    res = client.get(
        "/api/v1/admin/analytics",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert res.status_code == 200
    body = res.json()
    assert "total_complaints" in body
    assert "resolution_rate_percent" in body
    assert "department_workload" in body
    assert len(body["department_workload"]) == 5
