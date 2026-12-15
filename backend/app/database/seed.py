"""Database seeding for municipal departments and bootstrap administrator."""

from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import hash_password
from app.models.department import Department
from app.models.user import User

DEFAULT_DEPARTMENTS = [
    {
        "name": "Road Maintenance",
        "slug": "road-maintenance",
        "description": "Potholes, road surface damage, footpaths, and street signage.",
        "contact_email": "roads@nagriksetu.org",
    },
    {
        "name": "Sanitation",
        "slug": "sanitation",
        "description": "Garbage collection, waste accumulation, and public cleanliness.",
        "contact_email": "sanitation@nagriksetu.org",
    },
    {
        "name": "Water Supply",
        "slug": "water-supply",
        "description": "Water leakage, pipeline bursts, drainage, and waterlogging.",
        "contact_email": "water@nagriksetu.org",
    },
    {
        "name": "Electricity",
        "slug": "electricity",
        "description": "Streetlight outages, exposed wiring, and public lighting.",
        "contact_email": "electricity@nagriksetu.org",
    },
    {
        "name": "Public Safety",
        "slug": "public-safety",
        "description": "Hazardous infrastructure, fallen trees, and urgent civic safety risks.",
        "contact_email": "safety@nagriksetu.org",
    },
]


def seed_departments(db: Session) -> None:
    """Ensure the 5 core municipal departments exist."""
    existing_slugs = {row[0] for row in db.query(Department.slug).all()}
    created = False
    for dept in DEFAULT_DEPARTMENTS:
        if dept["slug"] not in existing_slugs:
            db.add(Department(**dept))
            created = True
    if created:
        db.commit()


def ensure_bootstrap_admin(db: Session) -> User | None:
    """Provision the configured administrator account if no admin exists yet."""
    settings = get_settings()
    existing_admin = db.query(User).filter(User.role == "admin").first()
    if existing_admin:
        return existing_admin

    email = settings.admin_bootstrap_email.strip().lower()
    password = settings.admin_bootstrap_password
    if not email or not password:
        return None

    existing_user = db.query(User).filter(User.email == email).first()
    if existing_user:
        return existing_user

    admin = User(
        full_name="Municipal Administrator",
        email=email,
        password_hash=hash_password(password),
        role="admin",
        is_active=True,
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)
    return admin


def run_seed(db: Session) -> None:
    """Run core idempotent production seeds (departments + configured admin)."""
    seed_departments(db)
    ensure_bootstrap_admin(db)
