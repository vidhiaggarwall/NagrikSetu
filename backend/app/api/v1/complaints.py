"""Citizen complaint submission, listing, tracking, and dashboard endpoints."""

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.complaint import (
    CitizenDashboardSummary,
    ComplaintResponse,
    PaginatedComplaintsResponse,
)
from app.services import complaint_service
from app.utils.file_upload import validate_and_save_image

router = APIRouter(prefix="/complaints")


@router.post("", response_model=ComplaintResponse, status_code=status.HTTP_201_CREATED)
async def submit_complaint(
    title: str = Form(..., min_length=4, max_length=200),
    description: str = Form(..., min_length=10, max_length=4000),
    category: str = Form(...),
    address: str = Form(..., min_length=3, max_length=300),
    severity_reported: str = Form("medium"),
    latitude: float | None = Form(None),
    longitude: float | None = Form(None),
    additional_details: str | None = Form(None),
    ai_suggested_category: str | None = Form(None),
    ai_confidence: float | None = Form(None),
    ai_status: str | None = Form(None),
    image: UploadFile | None = File(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ComplaintResponse:
    """Submit a new civic complaint with optional validated image upload."""
    image_path: str | None = None
    if image and image.filename:
        image_path = await validate_and_save_image(image)

    complaint = complaint_service.create_complaint(
        db,
        citizen=current_user,
        title=title,
        description=description,
        category=category,
        severity_reported=severity_reported,
        address=address,
        latitude=latitude,
        longitude=longitude,
        additional_details=additional_details,
        image_path=image_path,
        ai_suggested_category=ai_suggested_category,
        ai_confidence=ai_confidence,
        ai_status=ai_status,
    )
    return ComplaintResponse.model_validate(complaint)


@router.get("/my/summary", response_model=CitizenDashboardSummary)
def get_my_dashboard_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CitizenDashboardSummary:
    """Return authenticated citizen's dashboard metrics and recent activity."""
    summary = complaint_service.get_citizen_dashboard_summary(db, current_user.id)
    return CitizenDashboardSummary.model_validate(summary)


@router.get("/my", response_model=PaginatedComplaintsResponse)
def list_my_complaints(
    status_filter: str | None = Query(default=None, alias="status"),
    category: str | None = Query(default=None),
    search: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PaginatedComplaintsResponse:
    """List paginated complaints belonging to the authenticated citizen."""
    result = complaint_service.list_citizen_complaints(
        db,
        citizen_id=current_user.id,
        status_filter=status_filter,
        category_filter=category,
        search=search,
        page=page,
        page_size=page_size,
    )
    return PaginatedComplaintsResponse.model_validate(result)


@router.get("/{complaint_id}", response_model=ComplaintResponse)
def get_complaint_detail(
    complaint_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ComplaintResponse:
    """Return complaint details and timeline (owner or admin only)."""
    complaint = complaint_service.get_complaint_for_user(
        db, complaint_id=complaint_id, user=current_user
    )
    return ComplaintResponse.model_validate(complaint)
