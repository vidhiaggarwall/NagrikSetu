"""Administrator Command Centre API endpoints."""

import re
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.deps import require_admin
from app.database.session import get_db
from app.models.department import Department
from app.models.user import User
from app.schemas.complaint import (
    AdminAssignDepartmentRequest,
    AdminPriorityOverrideRequest,
    AdminStatusUpdateRequest,
    ComplaintResponse,
    PaginatedComplaintsResponse,
)
from app.services import admin_service

router = APIRouter(prefix="/admin")


class DepartmentCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    description: str | None = Field(default=None, max_length=500)
    contact_email: str | None = Field(default=None, max_length=255)


@router.get("/overview")
def admin_overview(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    """Return smart-city operations overview metrics."""
    return admin_service.get_admin_overview(db)


@router.get("/complaints", response_model=PaginatedComplaintsResponse)
def admin_list_complaints(
    status_filter: str | None = Query(default=None, alias="status"),
    category: str | None = Query(default=None),
    priority: str | None = Query(default=None),
    department_id: int | None = Query(default=None),
    search: str | None = Query(default=None),
    sort_by: str = Query(default="created_at"),
    sort_dir: str = Query(default="desc"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=15, ge=1, le=100),
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> PaginatedComplaintsResponse:
    """List all complaints with search, filtering, sorting, and pagination."""
    result = admin_service.list_admin_complaints(
        db,
        status_filter=status_filter,
        category=category,
        priority=priority,
        department_id=department_id,
        search=search,
        sort_by=sort_by,
        sort_dir=sort_dir,
        page=page,
        page_size=page_size,
    )
    return PaginatedComplaintsResponse.model_validate(result)


@router.post("/complaints/{complaint_id}/assign", response_model=ComplaintResponse)
def admin_assign_department(
    complaint_id: int,
    payload: AdminAssignDepartmentRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> ComplaintResponse:
    """Assign a complaint to a municipal department."""
    complaint = admin_service.assign_department(
        db,
        complaint_id=complaint_id,
        department_id=payload.department_id,
        admin=admin,
        notes=payload.notes,
    )
    return ComplaintResponse.model_validate(complaint)


@router.patch("/complaints/{complaint_id}/status", response_model=ComplaintResponse)
def admin_update_status(
    complaint_id: int,
    payload: AdminStatusUpdateRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> ComplaintResponse:
    """Update official complaint status and resolution notes."""
    complaint = admin_service.update_complaint_status(
        db,
        complaint_id=complaint_id,
        new_status=payload.status,
        message=payload.message,
        resolution_notes=payload.resolution_notes,
        admin=admin,
    )
    return ComplaintResponse.model_validate(complaint)


@router.post("/complaints/{complaint_id}/priority-override", response_model=ComplaintResponse)
def admin_override_priority(
    complaint_id: int,
    payload: AdminPriorityOverrideRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> ComplaintResponse:
    """Override complaint priority with an audited reason."""
    complaint = admin_service.override_priority(
        db,
        complaint_id=complaint_id,
        new_priority=payload.priority,
        reason=payload.reason,
        admin=admin,
    )
    return ComplaintResponse.model_validate(complaint)


@router.get("/departments")
def list_departments(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[dict]:
    """List all municipal departments."""
    depts = db.query(Department).order_by(Department.name.asc()).all()
    return [
        {
            "id": d.id,
            "name": d.name,
            "slug": d.slug,
            "description": d.description,
            "contact_email": d.contact_email,
            "is_active": d.is_active,
        }
        for d in depts
    ]


@router.post("/departments", status_code=status.HTTP_201_CREATED)
def create_department(
    payload: DepartmentCreateRequest,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    """Create a new municipal department."""
    slug = re.sub(r"[^a-z0-9]+", "-", payload.name.strip().lower()).strip("-")
    if db.query(Department).filter((Department.name == payload.name.strip()) | (Department.slug == slug)).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Department already exists.")

    dept = Department(
        name=payload.name.strip(),
        slug=slug,
        description=payload.description.strip() if payload.description else None,
        contact_email=payload.contact_email.strip() if payload.contact_email else None,
        is_active=True,
    )
    db.add(dept)
    db.commit()
    db.refresh(dept)
    return {
        "id": dept.id,
        "name": dept.name,
        "slug": dept.slug,
        "description": dept.description,
        "contact_email": dept.contact_email,
        "is_active": dept.is_active,
    }


@router.get("/users")
def list_citizens(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[dict]:
    """List registered citizen accounts and complaint counts."""
    return admin_service.list_citizens_with_counts(db)
