"""Complaint reporting, tracking, and citizen dashboard service."""

from datetime import datetime, timezone
import math
import uuid
from fastapi import HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.models.complaint import Complaint, ComplaintUpdate, PriorityHistory
from app.models.notification import Notification
from app.models.user import User
from app.schemas.complaint import COMPLAINT_CATEGORIES
from app.services.notification_service import create_notification
from app.services.priority_service import calculate_priority


def generate_reference_code(db: Session) -> str:
    """Generate a unique human-readable complaint reference code."""
    year = datetime.now(timezone.utc).year
    count = db.query(Complaint).count() + 1
    candidate = f"NS-{year}-{count:05d}"
    if db.query(Complaint.id).filter(Complaint.reference_code == candidate).first():
        candidate = f"NS-{year}-{uuid.uuid4().hex[:6].upper()}"
    return candidate


def create_complaint(
    db: Session,
    *,
    citizen: User,
    title: str,
    description: str,
    category: str,
    severity_reported: str,
    address: str,
    latitude: float | None,
    longitude: float | None,
    additional_details: str | None,
    image_path: str | None,
    ai_suggested_category: str | None,
    ai_confidence: float | None,
    ai_status: str | None,
) -> Complaint:
    """Create a complaint with initial timeline entry, priority calculation, and notification."""
    if category not in COMPLAINT_CATEGORIES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid category. Allowed: {', '.join(COMPLAINT_CATEGORIES)}",
        )

    priority, score, factors = calculate_priority(
        db,
        category=category,
        severity_reported=severity_reported,
        latitude=latitude,
        longitude=longitude,
    )

    ref_code = generate_reference_code(db)
    complaint = Complaint(
        reference_code=ref_code,
        citizen_id=citizen.id,
        title=title.strip(),
        description=description.strip(),
        category=category,
        status="submitted",
        severity_reported=severity_reported.lower(),
        priority=priority,
        priority_score=score,
        priority_factors=factors,
        address=address.strip(),
        latitude=latitude,
        longitude=longitude,
        additional_details=additional_details.strip() if additional_details else None,
        image_path=image_path,
        ai_suggested_category=ai_suggested_category,
        ai_confidence=ai_confidence,
        ai_status=ai_status,
    )
    db.add(complaint)
    db.flush()

    db.add(
        ComplaintUpdate(
            complaint_id=complaint.id,
            updated_by_id=citizen.id,
            status="submitted",
            message=f"Complaint {ref_code} submitted and queued for civic review.",
        )
    )
    db.add(
        PriorityHistory(
            complaint_id=complaint.id,
            previous_priority=None,
            new_priority=priority,
            score=score,
            factors=factors,
            is_override=False,
        )
    )
    create_notification(
        db,
        user_id=citizen.id,
        complaint_id=complaint.id,
        title=f"Complaint Submitted ({ref_code})",
        message=f"Your report '{complaint.title}' has been received with {priority.upper()} priority.",
    )

    db.commit()
    db.refresh(complaint)
    return complaint


def list_citizen_complaints(
    db: Session,
    *,
    citizen_id: int,
    status_filter: str | None = None,
    category_filter: str | None = None,
    search: str | None = None,
    page: int = 1,
    page_size: int = 10,
) -> dict:
    """Return paginated complaints owned strictly by citizen_id."""
    query = (
        db.query(Complaint)
        .options(joinedload(Complaint.department))
        .filter(Complaint.citizen_id == citizen_id)
    )

    if status_filter:
        query = query.filter(Complaint.status == status_filter)
    if category_filter:
        query = query.filter(Complaint.category == category_filter)
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Complaint.title.ilike(term),
                Complaint.reference_code.ilike(term),
                Complaint.address.ilike(term),
            )
        )

    total = query.count()
    total_pages = max(math.ceil(total / page_size), 1)
    items = (
        query.order_by(Complaint.created_at.desc())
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


def get_complaint_for_user(db: Session, *, complaint_id: int, user: User) -> Complaint:
    """Fetch a single complaint ensuring ownership for citizens or full access for admins."""
    complaint = (
        db.query(Complaint)
        .options(
            joinedload(Complaint.department),
            joinedload(Complaint.updates),
            joinedload(Complaint.priority_history),
        )
        .filter(Complaint.id == complaint_id)
        .first()
    )
    if not complaint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")

    if user.role != "admin" and complaint.citizen_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this complaint.",
        )
    return complaint


def get_citizen_dashboard_summary(db: Session, citizen_id: int) -> dict:
    """Aggregate dashboard statistics strictly from the citizen's database records."""
    complaints = (
        db.query(Complaint)
        .options(joinedload(Complaint.department))
        .filter(Complaint.citizen_id == citizen_id)
        .order_by(Complaint.created_at.desc())
        .all()
    )

    total = len(complaints)
    pending = sum(1 for c in complaints if c.status in ("submitted", "under_review", "assigned"))
    in_progress = sum(1 for c in complaints if c.status == "in_progress")
    resolved = sum(1 for c in complaints if c.status == "resolved")
    rejected = sum(1 for c in complaints if c.status == "rejected")

    status_counts = {
        "Submitted": sum(1 for c in complaints if c.status == "submitted"),
        "Under Review": sum(1 for c in complaints if c.status == "under_review"),
        "Assigned": sum(1 for c in complaints if c.status == "assigned"),
        "In Progress": in_progress,
        "Resolved": resolved,
        "Rejected": rejected,
    }
    status_distribution = [{"name": k, "value": v} for k, v in status_counts.items() if v > 0]

    unread_notifications = (
        db.query(Notification)
        .filter(Notification.user_id == citizen_id, Notification.is_read.is_(False))
        .count()
    )

    complaint_ids = [c.id for c in complaints]
    recent_activity: list[ComplaintUpdate] = []
    if complaint_ids:
        recent_activity = (
            db.query(ComplaintUpdate)
            .filter(ComplaintUpdate.complaint_id.in_(complaint_ids))
            .order_by(ComplaintUpdate.created_at.desc())
            .limit(8)
            .all()
        )

    return {
        "total_complaints": total,
        "pending_complaints": pending,
        "in_progress_complaints": in_progress,
        "resolved_complaints": resolved,
        "rejected_complaints": rejected,
        "unread_notifications": unread_notifications,
        "status_distribution": status_distribution,
        "recent_complaints": complaints[:5],
        "recent_activity": recent_activity,
    }
