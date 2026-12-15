"""CIA Triad cybersecurity verification tests."""

import pytest
from app.core.config import Settings


def test_production_security_guardrails() -> None:
    with pytest.raises(RuntimeError, match="JWT_SECRET_KEY"):
        Settings(app_env="production", debug=False, jwt_secret_key="short").validate_production_security()

    with pytest.raises(RuntimeError, match="DEBUG"):
        Settings(
            app_env="production",
            debug=True,
            jwt_secret_key="a" * 40,
        ).validate_production_security()

    with pytest.raises(RuntimeError, match="CORS_ORIGINS"):
        Settings(
            app_env="production",
            debug=False,
            jwt_secret_key="a" * 40,
            cors_origins="*",
        ).validate_production_security()


def test_security_headers_and_cache_control(client) -> None:
    health = client.get("/api/v1/health")
    assert health.headers["x-content-type-options"] == "nosniff"
    assert health.headers["x-frame-options"] == "DENY"
    assert "strict-origin-when-cross-origin" in health.headers["referrer-policy"]

    auth_res = client.post(
        "/api/v1/auth/login",
        json={"email": "nonexistent@example.com", "password": "WrongPassword1"},
    )
    assert auth_res.headers["cache-control"] == "no-store"


def test_password_complexity_enforced(client) -> None:
    res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Weak Pass",
            "email": "weak@example.com",
            "password": "alllowercase",
            "confirm_password": "alllowercase",
        },
    )
    assert res.status_code == 422


def test_rate_limiter_triggers_429(client, monkeypatch) -> None:
    from app.core.config import get_settings

    monkeypatch.setenv("RATE_LIMIT_ENABLED", "true")
    get_settings.cache_clear()
    try:
        statuses = []
        for _ in range(22):
            r = client.post(
                "/api/v1/auth/login",
                json={"email": "nobody@example.com", "password": "WrongPassword1"},
            )
            statuses.append(r.status_code)
        assert 429 in statuses
    finally:
        monkeypatch.setenv("RATE_LIMIT_ENABLED", "false")
        get_settings.cache_clear()
