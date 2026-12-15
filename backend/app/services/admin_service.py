"""Administrator Command Centre business logic."""

from datetime import datetime, timezone
import math
from fastapi import HTTPException, status
from sqlalchemy import asc, desc, func, or_
from sqlalchemy.orm import Session, joinedload

from app.models.complaint import (
    Complaint,
    ComplaintAssignment,
    ComplaintUpdate,
    PriorityHistory,
)
from app.models.department import Department
from app.models.user import User
from app.services.notification_service import create_notification


def get_admin_overview(db: Session) -> dict:
    """Compute real-time command centre metrics from database records."""
    complaints = db.query(Complaint).all()
    total = len(complaints)
    pending = sum(1 for c in complaints if c.status in ("submitted", "under_review", "assigned"))
    in_progress = sum(1 for c in complaints if c.status == "in_progress")
    resolved = sum(1 for c in complaints if c.status == "resolved")
    high_priority = sum(
        1 for c in complaints
        if c.priority in ("high", "critical") and c.status not in ("resolved", "rejected")
    )

    resolution_hours: list[float] = []
    for c in complaints:
        if c.status == "resolved" and c.resolved_at and c.created_at:
            resolved_at = c.resolved_at if c.resolved_at.tzinfo else c.resolved_at.replace(tzinfo=timezone.utc)
            created_at = c.created_at if c.created_at.tzinfo else c.created_at.replace(tzinfo=timezone.utc)
            resolution_hours.append(max((resolved_at - created_at).total_seconds() / 3600.0, 0.0))

    avg_resolution_hours = round(sum(resolution_hours) / len(resolution_hours), 1) if resolution_hours else None

    departments = db.query(Department).filter(Department.is_active.is_(True)).all()
    dept_perf = []
    for dept in departments:
        dept_complaints = [c for c in complaints if c.department_id == dept.id]
        dept_resolved = sum(1 for c in dept_complaints if c.status == "resolved")
        dept_perf.append(
            {
                "id": dept.id,
                "name": dept.name,
                "total": len(dept_complaints),
                "resolved": dept_resolved,
                "open": len(dept_complaints) - dept_resolved,
            }
        )

    return {
        "total_complaints": total,
        "pending_complaints": pending,
        "in_progress_complaints": in_progress,
        "resolved_complaints": resolved,
        "high_priority_complaints": high_priority,
        "average_resolution_hours": avg_resolution_hours,
        "department_performance": dept_perf,
    }


def list_admin_complaints(
    db: Session,
    *,
    status_filter: str | None = None,
    category: str | None = None,
    priority: str | None = None,
    department_id: int | None = None,
    search: str | None = None,
    sort_by: str = "created_at",
    sort_dir: str = "desc",
    page: int = 1,
    page_size: int = 15,
) -> dict:
    """List paginated, filterable, sortable complaints for administrators."""
    query = db.query(Complaint).options(
        joinedload(Complaint.department),
        joinedload(Complaint.updates),
        joinedload(Complaint.priority_history),
    )

    if status_filter:
        query = query.filter(Complaint.status == status_filter)
    if category:
        query = query.filter(Complaint.category == category)
    if priority:
        query = query.filter(Complaint.priority == priority)
    if department_id is not None:
        query = query.filter(Complaint.department_id == department_id)
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Complaint.title.ilike(term),
                Complaint.reference_code.ilike(term),
                Complaint.address.ilike(term),
            )
        )

    sort_col_map = {
        "created_at": Complaint.created_at,
        "priority_score": Complaint.priority_score,
        "status": Complaint.status,
    }
    col = sort_col_map.get(sort_by, Complaint.created_at)
    order_expr = asc(col) if sort_dir == "asc" else desc(col)

    total = query.count()
    total_pages = max(math.ceil(total / page_size), 1)
    items = (
        query.order_by(order_expr)
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }


def assign_department(
    db: Session,
    *,
    complaint_id: int,
    department_id: int,
    admin: User,
    notes: str | None = None,
) -> Complaint:
    """Assign a complaint to a municipal department and notify the citizen."""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")

    department = db.query(Department).filter(Department.id == department_id, Department.is_active.is_(True)).first()
    if not department:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Department not found.")

    complaint.department_id = department.id
    if complaint.status in ("submitted", "under_review"):
        complaint.status = "assigned"

    db.add(
        ComplaintAssignment(
            complaint_id=complaint.id,
            department_id=department.id,
            assigned_by_id=admin.id,
            notes=notes.strip() if notes else None,
        )
    )
    msg = notes.strip() if notes else f"Assigned to {department.name} for action."
    db.add(
        ComplaintUpdate(
            complaint_id=complaint.id,
            updated_by_id=admin.id,
            status=complaint.status,
            message=msg,
            department_name=department.name,
        )
    )
    create_notification(
        db,
        user_id=complaint.citizen_id,
        complaint_id=complaint.id,
        title=f"Department Assigned ({complaint.reference_code})",
        message=f"Your complaint has been assigned to {department.name}.",
    )

    db.commit()
    db.refresh(complaint)
    return complaint


def update_complaint_status(
    db: Session,
    *,
    complaint_id: int,
    new_status: str,
    message: str,
    resolution_notes: str | None,
    admin: User,
) -> Complaint:
    """Update official complaint status and notify the citizen."""
    complaint = (
        db.query(Complaint)
        .options(joinedload(Complaint.department))
        .filter(Complaint.id == complaint_id)
        .first()
    )
    if not complaint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")

    complaint.status = new_status
    if resolution_notes is not None:
        complaint.resolution_notes = resolution_notes.strip() or None
    if new_status == "resolved":
        complaint.resolved_at = datetime.now(timezone.utc)

    dept_name = complaint.department.name if complaint.department else None
    db.add(
        ComplaintUpdate(
            complaint_id=complaint.id,
            updated_by_id=admin.id,
            status=new_status,
            message=message.strip(),
            department_name=dept_name,
        )
    )
    create_notification(
        db,
        user_id=complaint.citizen_id,
        complaint_id=complaint.id,
        title=f"Status Updated: {new_status.replace('_', ' ').title()} ({complaint.reference_code})",
        message=message.strip(),
    )

    db.commit()
    db.refresh(complaint)
    return complaint


def override_priority(
    db: Session,
    *,
    complaint_id: int,
    new_priority: str,
    reason: str,
    admin: User,
) -> Complaint:
    """Allow an administrator to override complaint priority with a recorded reason."""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")

    previous = complaint.priority
    complaint.priority = new_priority

    db.add(
        PriorityHistory(
            complaint_id=complaint.id,
            previous_priority=previous,
            new_priority=new_priority,
            score=complaint.priority_score,
            factors=complaint.priority_factors,
            is_override=True,
            override_reason=reason.strip(),
            changed_by_id=admin.id,
        )
    )
    db.commit()
    db.refresh(complaint)
    return complaint


def list_citizens_with_counts(db: Session) -> list[dict]:
    """Return registered citizens with their complaint counts."""
    rows = (
        db.query(User, func.count(Complaint.id).label("complaint_count"))
        .outerjoin(Complaint, Complaint.citizen_id == User.id)
        .filter(User.role == "citizen")
        .group_by(User.id)
        .order_by(User.created_at.desc())
        .all()
    )
    return [
        {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "phone": user.phone,
            "is_active": user.is_active,
            "created_at": user.created_at,
            "complaint_count": count,
        }
        for user, count in rows
    ]
