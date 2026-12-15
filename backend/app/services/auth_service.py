"""Authentication and user profile business logic."""

from fastapi import HTTPException, status
import jwt
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import (
    create_access_token,
    create_reset_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.models.user import User
from app.schemas.auth import (
    ChangePasswordRequest,
    CitizenRegisterRequest,
    LoginRequest,
    ProfileUpdateRequest,
    ResetPasswordRequest,
)


def register_citizen(db: Session, payload: CitizenRegisterRequest) -> tuple[str, User]:
    """Register a new citizen account. Never allows self-assignment of admin role."""
    normalized_email = payload.email.strip().lower()
    existing = db.query(User).filter(User.email == normalized_email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists.",
        )

    user = User(
        full_name=payload.full_name.strip(),
        email=normalized_email,
        password_hash=hash_password(payload.password),
        phone=payload.phone.strip() if payload.phone else None,
        role="citizen",
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user_id=user.id, role=user.role)
    return token, user


def authenticate_user(db: Session, payload: LoginRequest, required_role: str | None = None) -> tuple[str, User]:
    """Authenticate user credentials and optionally enforce role."""
    normalized_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()

    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated.",
        )

    if required_role and user.role != required_role:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"This portal is restricted to {required_role} accounts.",
        )

    token = create_access_token(user_id=user.id, role=user.role)
    return token, user


def update_profile(db: Session, user: User, payload: ProfileUpdateRequest) -> User:
    """Update authenticated user's name and phone."""
    user.full_name = payload.full_name.strip()
    user.phone = payload.phone.strip() if payload.phone else None
    db.commit()
    db.refresh(user)
    return user


def change_password(db: Session, user: User, payload: ChangePasswordRequest) -> None:
    """Change password for authenticated user."""
    if not verify_password(payload.current_password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect.",
        )
    user.password_hash = hash_password(payload.new_password)
    db.commit()


def request_password_reset(db: Session, email: str) -> dict:
    """Generate a reset token if account exists. Never leak account existence in production."""
    settings = get_settings()
    normalized_email = email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email, User.is_active.is_(True)).first()

    response: dict = {
        "message": "If an active account exists for this email, password reset instructions have been prepared."
    }
    if user and settings.app_env.lower() == "development" and settings.debug:
        response["dev_reset_token"] = create_reset_token(user.email)
    return response


def reset_password_with_token(db: Session, payload: ResetPasswordRequest) -> None:
    """Verify reset token and update password."""
    try:
        decoded = decode_token(payload.token)
        if decoded.get("type") != "password_reset":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid reset token.")
        email = decoded.get("sub")
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token.",
        )

    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Account not found.")

    user.password_hash = hash_password(payload.new_password)
    db.commit()
