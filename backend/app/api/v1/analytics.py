"""Analytics API endpoints powered strictly by database records."""

from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, joinedload

from app.core.deps import require_admin
from app.database.session import get_db
from app.models.complaint import Complaint
from app.models.department import Department
from app.models.user import User

router = APIRouter(prefix="/admin/analytics")


@router.get("")
def get_analytics(
    days: int | None = Query(default=None, ge=1, le=365),
    category: str | None = Query(default=None),
    department_id: int | None = Query(default=None),
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    """Return database-backed civic analytics for Recharts dashboards."""
    query = db.query(Complaint).options(joinedload(Complaint.department))

    if days:
        cutoff = datetime.now(timezone.utc) - timedelta(days=days)
        query = query.filter(Complaint.created_at >= cutoff)
    if category:
        query = query.filter(Complaint.category == category)
    if department_id is not None:
        query = query.filter(Complaint.department_id == department_id)

    complaints = query.all()
    total = len(complaints)
    resolved = [c for c in complaints if c.status == "resolved"]
    resolution_rate = round((len(resolved) / total) * 100.0, 1) if total > 0 else 0.0

    resolution_hours: list[float] = []
    for c in resolved:
        if c.resolved_at and c.created_at:
            r_at = c.resolved_at if c.resolved_at.tzinfo else c.resolved_at.replace(tzinfo=timezone.utc)
            c_at = c.created_at if c.created_at.tzinfo else c.created_at.replace(tzinfo=timezone.utc)
            resolution_hours.append(max((r_at - c_at).total_seconds() / 3600.0, 0.0))

    avg_resolution_hours = (
        round(sum(resolution_hours) / len(resolution_hours), 1) if resolution_hours else None
    )

    by_category_counts = Counter(c.category for c in complaints)
    by_category = [{"category": k, "count": v} for k, v in by_category_counts.most_common()]

    by_status_counts = Counter(c.status for c in complaints)
    by_status = [
        {"status": k.replace("_", " ").title(), "count": v}
        for k, v in by_status_counts.items()
    ]

    monthly_map: dict[str, int] = defaultdict(int)
    for c in complaints:
        if c.created_at:
            monthly_map[c.created_at.strftime("%Y-%m")] += 1
    monthly_trends = [{"month": k, "count": monthly_map[k]} for k in sorted(monthly_map.keys())]

    departments = db.query(Department).filter(Department.is_active.is_(True)).all()
    dept_workload = []
    for d in departments:
        d_items = [c for c in complaints if c.department_id == d.id]
        d_resolved = sum(1 for c in d_items if c.status == "resolved")
        dept_workload.append(
            {
                "department": d.name,
                "open": len(d_items) - d_resolved,
                "resolved": d_resolved,
                "total": len(d_items),
            }
        )

    area_counts = Counter(c.address for c in complaints if c.address)
    recurring_areas = [{"area": k, "count": v} for k, v in area_counts.most_common(6)]

    return {
        "total_complaints": total,
        "resolved_complaints": len(resolved),
        "resolution_rate_percent": resolution_rate,
        "average_resolution_hours": avg_resolution_hours,
        "by_category": by_category,
        "by_status": by_status,
        "monthly_trends": monthly_trends,
        "department_workload": dept_workload,
        "recurring_areas": recurring_areas,
    }
