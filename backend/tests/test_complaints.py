"""Citizen complaint submission, ownership isolation, dashboard, and notification tests."""

from io import BytesIO
from PIL import Image


def _register_user(client, email: str, name: str = "Test Citizen") -> str:
    res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": name,
            "email": email,
            "password": "Password123!",
            "confirm_password": "Password123!",
        },
    )
    assert res.status_code == 201
    return res.json()["access_token"]


def _make_png_bytes() -> bytes:
    buf = BytesIO()
    Image.new("RGB", (64, 64), color=(150, 102, 190)).save(buf, format="PNG")
    return buf.getvalue()


def test_complaint_lifecycle_and_ownership(client) -> None:
    token_a = _register_user(client, "citizen_a@example.com", "Citizen A")
    token_b = _register_user(client, "citizen_b@example.com", "Citizen B")

    # Citizen A submits a complaint with a valid PNG image
    res = client.post(
        "/api/v1/complaints",
        headers={"Authorization": f"Bearer {token_a}"},
        data={
            "title": "Large pothole near Main Market",
            "description": "Deep pothole causing traffic slowdown and hazard for two-wheelers.",
            "category": "Road damage and potholes",
            "severity_reported": "high",
            "address": "Main Market Road, Block B",
            "latitude": "28.6139",
            "longitude": "77.2090",
        },
        files={"image": ("pothole.png", _make_png_bytes(), "image/png")},
    )
    assert res.status_code == 201
    complaint = res.json()
    assert complaint["reference_code"].startswith("NS-")
    assert complaint["status"] == "submitted"
    assert complaint["priority"] in ("medium", "high", "critical")
    assert complaint["image_path"].startswith("/uploads/")
    complaint_id = complaint["id"]

    # Citizen A dashboard reflects 1 total, 1 pending, 1 unread notification
    summary = client.get(
        "/api/v1/complaints/my/summary",
        headers={"Authorization": f"Bearer {token_a}"},
    )
    assert summary.status_code == 200
    assert summary.json()["total_complaints"] == 1
    assert summary.json()["pending_complaints"] == 1
    assert summary.json()["unread_notifications"] == 1

    # Citizen B cannot view Citizen A's private complaint detail
    forbidden = client.get(
        f"/api/v1/complaints/{complaint_id}",
        headers={"Authorization": f"Bearer {token_b}"},
    )
    assert forbidden.status_code == 403

    # Citizen B's list is empty
    list_b = client.get(
        "/api/v1/complaints/my",
        headers={"Authorization": f"Bearer {token_b}"},
    )
    assert list_b.status_code == 200
    assert list_b.json()["total"] == 0

    # Invalid file upload must be rejected
    bad_upload = client.post(
        "/api/v1/complaints",
        headers={"Authorization": f"Bearer {token_a}"},
        data={
            "title": "Fake image test",
            "description": "Attempting to upload a non-image payload.",
            "category": "Other",
            "address": "Test Street",
        },
        files={"image": ("evil.png", b"not-a-real-image", "image/png")},
    )
    assert bad_upload.status_code == 400
