"""Explainable rule-based priority scoring engine.

Formula (0 - 100 scale):
  1. Reported Severity Weight (0 - 35):
     - low: 10, medium: 20, high: 28, critical: 35
  2. Category & Public Safety Risk Weight (0 - 30):
     - Public safety: 30
     - Drainage and waterlogging: 24
     - Water leakage: 22
     - Road damage and potholes: 20
     - Streetlight problems: 18
     - Garbage and sanitation: 15
     - Other: 10
  3. Time Elapsed Escalation (0 - 20):
     - +2 points per 24 hours open (capped at 20 points after 10 days)
  4. Nearby Duplicate Cluster Boost (0 - 15):
     - +5 points per nearby open complaint (within ~0.005 deg / ~500m) in the same category, capped at 15.

Priority Tier Thresholds:
  - >= 75: critical
  - >= 55: high
  - >= 35: medium
  - < 35:  low
"""

from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.models.complaint import Complaint

SEVERITY_WEIGHTS: dict[str, float] = {
    "low": 10.0,
    "medium": 20.0,
    "high": 28.0,
    "critical": 35.0,
}

CATEGORY_RISK_WEIGHTS: dict[str, float] = {
    "Public safety": 30.0,
    "Drainage and waterlogging": 24.0,
    "Water leakage": 22.0,
    "Road damage and potholes": 20.0,
    "Streetlight problems": 18.0,
    "Garbage and sanitation": 15.0,
    "Other": 10.0,
}


def score_to_priority(score: float) -> str:
    """Map numeric score (0-100) to priority tier."""
    if score >= 75.0:
        return "critical"
    if score >= 55.0:
        return "high"
    if score >= 35.0:
        return "medium"
    return "low"


def count_nearby_duplicates(
    db: Session,
    category: str,
    latitude: float | None,
    longitude: float | None,
    exclude_id: int | None = None,
) -> int:
    """Count open complaints in the same category within ~500m bounding box."""
    if latitude is None or longitude is None:
        return 0

    delta = 0.005  # ~550 meters
    query = db.query(Complaint).filter(
        Complaint.category == category,
        Complaint.status.notin_(["resolved", "rejected"]),
        Complaint.latitude.isnot(None),
        Complaint.longitude.isnot(None),
        Complaint.latitude.between(latitude - delta, latitude + delta),
        Complaint.longitude.between(longitude - delta, longitude + delta),
    )
    if exclude_id is not None:
        query = query.filter(Complaint.id != exclude_id)
    return query.count()


def calculate_priority(
    db: Session,
    *,
    category: str,
    severity_reported: str,
    latitude: float | None = None,
    longitude: float | None = None,
    created_at: datetime | None = None,
    exclude_id: int | None = None,
) -> tuple[str, float, dict]:
    """Compute explainable rule-based priority level, score, and factor breakdown."""
    sev_key = (severity_reported or "medium").lower()
    severity_score = SEVERITY_WEIGHTS.get(sev_key, 20.0)
    category_score = CATEGORY_RISK_WEIGHTS.get(category, 10.0)

    now = datetime.now(timezone.utc)
    ref_time = created_at or now
    if ref_time.tzinfo is None:
        ref_time = ref_time.replace(tzinfo=timezone.utc)
    hours_open = max((now - ref_time).total_seconds() / 3600.0, 0.0)
    time_score = min(round((hours_open / 24.0) * 2.0, 1), 20.0)

    nearby_count = count_nearby_duplicates(db, category, latitude, longitude, exclude_id=exclude_id)
    duplicate_score = min(float(nearby_count * 5), 15.0)

    total_score = round(min(severity_score + category_score + time_score + duplicate_score, 100.0), 1)
    priority = score_to_priority(total_score)

    factors = {
        "engine": "explainable_rule_based_v1",
        "severity_weight": severity_score,
        "category_risk_weight": category_score,
        "time_elapsed_weight": time_score,
        "nearby_duplicates_count": nearby_count,
        "nearby_duplicates_weight": duplicate_score,
        "total_score": total_score,
    }
    return priority, total_score, factors
