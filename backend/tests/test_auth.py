"""Authentication and role-based access control tests."""

from app.core.config import get_settings


def test_citizen_registration_and_login(client) -> None:
    reg_payload = {
        "full_name": "Aarav Verma",
        "email": "aarav@example.com",
        "password": "StrongPassword123",
        "confirm_password": "StrongPassword123",
        "phone": "+919876543210",
        "role": "admin",  # Should be ignored; public registration always assigns citizen
    }
    res = client.post("/api/v1/auth/register", json=reg_payload)
    assert res.status_code == 201
    data = res.json()
    assert data["user"]["role"] == "citizen"
    assert data["user"]["email"] == "aarav@example.com"
    assert "access_token" in data

    # Duplicate registration must fail with 409
    dup = client.post("/api/v1/auth/register", json=reg_payload)
    assert dup.status_code == 409

    # Citizen cannot access admin login portal
    admin_attempt = client.post(
        "/api/v1/auth/admin/login",
        json={"email": "aarav@example.com", "password": "StrongPassword123"},
    )
    assert admin_attempt.status_code == 403

    # Citizen can log in via standard login
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "aarav@example.com", "password": "StrongPassword123"},
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]

    # Profile fetch and update
    me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["full_name"] == "Aarav Verma"

    patch_res = client.patch(
        "/api/v1/auth/me",
        json={"full_name": "Aarav V.", "phone": "+919811111111"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["full_name"] == "Aarav V."


def test_seeded_admin_login(client) -> None:
    settings = get_settings()
    res = client.post(
        "/api/v1/auth/admin/login",
        json={
            "email": settings.admin_bootstrap_email,
            "password": settings.admin_bootstrap_password,
        },
    )
    assert res.status_code == 200
    assert res.json()["user"]["role"] == "admin"
