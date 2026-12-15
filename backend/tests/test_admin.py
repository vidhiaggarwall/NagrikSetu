"""Admin Command Centre authorisation and workflow tests."""

from app.core.config import get_settings


def test_admin_workflow_and_rbac(client) -> None:
    # Register a citizen and submit a complaint
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Meera Nair",
            "email": "meera@example.com",
            "password": "Password123!",
            "confirm_password": "Password123!",
        },
    )
    citizen_token = reg.json()["access_token"]

    c_res = client.post(
        "/api/v1/complaints",
        headers={"Authorization": f"Bearer {citizen_token}"},
        data={
            "title": "Water pipeline leak on Ring Road",
            "description": "Continuous clean water leakage flooding the roadside.",
            "category": "Water leakage",
            "severity_reported": "high",
            "address": "Ring Road Junction",
        },
    )
    complaint_id = c_res.json()["id"]

    # Citizen must be blocked from all admin endpoints
    assert (
        client.get("/api/v1/admin/overview", headers={"Authorization": f"Bearer {citizen_token}"}).status_code
        == 403
    )
    assert (
        client.patch(
            f"/api/v1/admin/complaints/{complaint_id}/status",
            headers={"Authorization": f"Bearer {citizen_token}"},
            json={"status": "resolved", "message": "Trying to self-resolve"},
        ).status_code
        == 403
    )

    # Admin logs in
    settings = get_settings()
    admin_res = client.post(
        "/api/v1/auth/admin/login",
        json={
            "email": settings.admin_bootstrap_email,
            "password": settings.admin_bootstrap_password,
        },
    )
    admin_token = admin_res.json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # Admin assigns Water Supply department
    depts = client.get("/api/v1/admin/departments", headers=admin_headers).json()
    water_dept = next(d for d in depts if d["name"] == "Water Supply")

    assign_res = client.post(
        f"/api/v1/admin/complaints/{complaint_id}/assign",
        headers=admin_headers,
        json={"department_id": water_dept["id"], "notes": "Dispatching valve repair team"},
    )
    assert assign_res.status_code == 200
    assert assign_res.json()["status"] == "assigned"
    assert assign_res.json()["department"]["name"] == "Water Supply"

    # Admin overrides priority with recorded reason
    prio_res = client.post(
        f"/api/v1/admin/complaints/{complaint_id}/priority-override",
        headers=admin_headers,
        json={"priority": "critical", "reason": "Main trunk line affected near hospital."},
    )
    assert prio_res.status_code == 200
    assert prio_res.json()["priority"] == "critical"

    # Admin resolves complaint
    resolve_res = client.patch(
        f"/api/v1/admin/complaints/{complaint_id}/status",
        headers=admin_headers,
        json={
            "status": "resolved",
            "message": "Pipeline joint sealed and pressure restored.",
            "resolution_notes": "Replaced gasket on 150mm main line.",
        },
    )
    assert resolve_res.status_code == 200
    assert resolve_res.json()["status"] == "resolved"
    assert resolve_res.json()["resolved_at"] is not None

    # Citizen received notifications for submission, assignment, and resolution
    notifs = client.get(
        "/api/v1/notifications",
        headers={"Authorization": f"Bearer {citizen_token}"},
    ).json()
    assert notifs["unread_count"] == 3
