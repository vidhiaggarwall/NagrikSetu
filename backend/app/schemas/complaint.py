"""Pydantic schemas for complaints, timelines, assignments, and dashboards."""

from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

COMPLAINT_CATEGORIES = (
    "Road damage and potholes",
    "Garbage and sanitation",
    "Water leakage",
    "Streetlight problems",
    "Drainage and waterlogging",
    "Public safety",
    "Other",
)

COMPLAINT_STATUSES = (
    "submitted",
    "under_review",
    "assigned",
    "in_progress",
    "resolved",
    "rejected",
)

PRIORITY_LEVELS = ("low", "medium", "high", "critical")


class ComplaintUpdateResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: str
    message: str
    department_name: str | None
    created_at: datetime


class PriorityHistoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    previous_priority: str | None
    new_priority: str
    score: float
    factors: dict | None
    is_override: bool
    override_reason: str | None
    created_at: datetime


class DepartmentBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str


class ComplaintResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    reference_code: str
    citizen_id: int
    department_id: int | None
    department: DepartmentBrief | None = None
    title: str
    description: str
    category: str
    status: str
    severity_reported: str
    priority: str
    priority_score: float
    priority_factors: dict | None
    address: str
    latitude: float | None
    longitude: float | None
    additional_details: str | None
    image_path: str | None
    ai_suggested_category: str | None
    ai_confidence: float | None
    ai_status: str | None
    resolution_notes: str | None
    resolved_at: datetime | None
    created_at: datetime
    updated_at: datetime
    updates: list[ComplaintUpdateResponse] = []
    priority_history: list[PriorityHistoryResponse] = []


class PaginatedComplaintsResponse(BaseModel):
    items: list[ComplaintResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class CitizenDashboardSummary(BaseModel):
    total_complaints: int
    pending_complaints: int
    in_progress_complaints: int
    resolved_complaints: int
    rejected_complaints: int
    unread_notifications: int
    status_distribution: list[dict]
    recent_complaints: list[ComplaintResponse]
    recent_activity: list[ComplaintUpdateResponse]


class AdminStatusUpdateRequest(BaseModel):
    status: Literal["submitted", "under_review", "assigned", "in_progress", "resolved", "rejected"]
    message: str = Field(min_length=3, max_length=1000)
    resolution_notes: str | None = Field(default=None, max_length=2000)


class AdminAssignDepartmentRequest(BaseModel):
    department_id: int
    notes: str | None = Field(default=None, max_length=500)


class AdminPriorityOverrideRequest(BaseModel):
    priority: Literal["low", "medium", "high", "critical"]
    reason: str = Field(min_length=5, max_length=500)
