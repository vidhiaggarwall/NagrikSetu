"""Public map and privacy protection tests."""


def test_public_map_privacy_and_stats(client) -> None:
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Private Citizen",
            "email": "private@example.com",
            "phone": "+919999999999",
            "password": "Password123!",
            "confirm_password": "Password123!",
        },
    )
    token = reg.json()["access_token"]

    c_res = client.post(
        "/api/v1/complaints",
        headers={"Authorization": f"Bearer {token}"},
        data={
            "title": "Broken streetlight near Park",
            "description": "Streetlight is completely off causing dark stretch.",
            "category": "Streetlight problems",
            "address": "Central Park Avenue",
            "latitude": "28.613945",
            "longitude": "77.209012",
        },
    )
    ref_code = c_res.json()["reference_code"]

    # Public reference tracking works without auth and exposes no PII
    track_res = client.get(f"/api/v1/public/complaints/track/{ref_code}")
    assert track_res.status_code == 200
    tracked = track_res.json()
    assert tracked["reference_code"] == ref_code
    assert "email" not in tracked
    assert "citizen_id" not in tracked
    assert len(tracked["updates"]) == 1

    map_res = client.get("/api/v1/public/complaints/map")
    assert map_res.status_code == 200
    items = map_res.json()
    assert len(items) == 1
    item = items[0]
    # Privacy checks: no PII fields and rounded coordinates
    assert "email" not in item
    assert "phone" not in item
    assert "citizen_id" not in item
    assert item["latitude"] == 28.614
    assert item["longitude"] == 77.209

    stats_res = client.get("/api/v1/public/stats")
    assert stats_res.status_code == 200
    assert stats_res.json()["total_complaints"] == 1
    assert stats_res.json()["departments_count"] == 5
