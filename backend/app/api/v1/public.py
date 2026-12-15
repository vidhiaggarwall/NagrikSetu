"""Privacy-aware public endpoints for the interactive city map and platform stats."""

from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session, joinedload

from app.database.session import get_db
from app.models.complaint import Complaint
from app.models.department import Department

router = APIRouter(prefix="/public")


class PublicMapComplaint(BaseModel):
    id: int
    reference_code: str
    title: str
    category: str
    status: str
    priority: str
    area_label: str
    latitude: float
    longitude: float
    department_name: str | None
    created_at: datetime


class PublicPlatformStats(BaseModel):
    total_complaints: int
    resolved_complaints: int
    active_complaints: int
    departments_count: int


@router.get("/stats", response_model=PublicPlatformStats)
def get_public_stats(db: Session = Depends(get_db)) -> PublicPlatformStats:
    """Return aggregate public civic statistics from the database."""
    total = db.query(Complaint).count()
    resolved = db.query(Complaint).filter(Complaint.status == "resolved").count()
    active = db.query(Complaint).filter(Complaint.status.notin_(["resolved", "rejected"])).count()
    depts = db.query(Department).filter(Department.is_active.is_(True)).count()
    return PublicPlatformStats(
        total_complaints=total,
        resolved_complaints=resolved,
        active_complaints=active,
        departments_count=depts,
    )


@router.get("/complaints/map", response_model=list[PublicMapComplaint])
def get_public_map_complaints(
    category: str | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    priority: str | None = Query(default=None),
    days: int | None = Query(default=None, ge=1, le=365),
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[PublicMapComplaint]:
    """Return privacy-aware complaint markers with rounded coordinates and no PII."""
    query = (
        db.query(Complaint)
        .options(joinedload(Complaint.department))
        .filter(Complaint.latitude.isnot(None), Complaint.longitude.isnot(None))
    )

    if category:
        query = query.filter(Complaint.category == category)
    if status_filter:
        query = query.filter(Complaint.status == status_filter)
    if priority:
        query = query.filter(Complaint.priority == priority)
    if days:
        cutoff = datetime.now(timezone.utc) - timedelta(days=days)
        query = query.filter(Complaint.created_at >= cutoff)
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(Complaint.address.ilike(term) | Complaint.title.ilike(term))

    complaints = query.order_by(Complaint.created_at.desc()).limit(300).all()

    return [
        PublicMapComplaint(
            id=c.id,
            reference_code=c.reference_code,
            title=c.title,
            category=c.category,
            status=c.status,
            priority=c.priority,
            area_label=c.address,
            # Round to 3 decimals (~110m) to protect exact residential privacy on public endpoints
            latitude=round(float(c.latitude), 3),
            longitude=round(float(c.longitude), 3),
            department_name=c.department.name if c.department else None,
            created_at=c.created_at,
        )
        for c in complaints
    ]


class PublicTrackedUpdate(BaseModel):
    status: str
    message: str
    department_name: str | None
    created_at: datetime


class PublicTrackedComplaint(BaseModel):
    reference_code: str
    title: str
    category: str
    status: str
    priority: str
    priority_score: float
    area_label: str
    department_name: str | None
    created_at: datetime
    updated_at: datetime
    updates: list[PublicTrackedUpdate]


@router.get("/complaints/track/{reference_code}", response_model=PublicTrackedComplaint)
def track_complaint_by_reference(
    reference_code: str,
    db: Session = Depends(get_db),
) -> PublicTrackedComplaint:
    """Privacy-safe public lookup by complaint reference code (no PII)."""
    code = reference_code.strip().upper()
    complaint = (
        db.query(Complaint)
        .options(joinedload(Complaint.department), joinedload(Complaint.updates))
        .filter(Complaint.reference_code == code)
        .first()
    )
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No complaint found with reference code '{code}'.",
        )

    return PublicTrackedComplaint(
        reference_code=complaint.reference_code,
        title=complaint.title,
        category=complaint.category,
        status=complaint.status,
        priority=complaint.priority,
        priority_score=complaint.priority_score,
        area_label=complaint.address,
        department_name=complaint.department.name if complaint.department else None,
        created_at=complaint.created_at,
        updated_at=complaint.updated_at,
        updates=[
            PublicTrackedUpdate(
                status=u.status,
                message=u.message,
                department_name=u.department_name,
                created_at=u.created_at,
            )
            for u in complaint.updates
        ],
    )
