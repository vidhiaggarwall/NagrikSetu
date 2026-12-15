"""Notification business logic."""

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.notification import Notification


def create_notification(
    db: Session,
    *,
    user_id: int,
    complaint_id: int | None,
    title: str,
    message: str,
) -> Notification:
    """Create a notification record inside the caller's transaction."""
    notif = Notification(
        user_id=user_id,
        complaint_id=complaint_id,
        title=title,
        message=message,
        is_read=False,
    )
    db.add(notif)
    return notif


def list_user_notifications(db: Session, user_id: int, limit: int = 50) -> tuple[list[Notification], int]:
    """Return user's notifications and unread count."""
    items = (
        db.query(Notification)
        .filter(Notification.user_id == user_id)
        .order_by(Notification.created_at.desc())
        .limit(limit)
        .all()
    )
    unread_count = (
        db.query(Notification)
        .filter(Notification.user_id == user_id, Notification.is_read.is_(False))
        .count()
    )
    return items, unread_count


def mark_as_read(db: Session, user_id: int, notification_id: int) -> Notification:
    """Mark a single notification as read if owned by user."""
    notif = (
        db.query(Notification)
        .filter(Notification.id == notification_id, Notification.user_id == user_id)
        .first()
    )
    if not notif:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found.")
    notif.is_read = True
    db.commit()
    db.refresh(notif)
    return notif


def mark_all_as_read(db: Session, user_id: int) -> int:
    """Mark all unread notifications for user as read."""
    updated = (
        db.query(Notification)
        .filter(Notification.user_id == user_id, Notification.is_read.is_(False))
        .update({"is_read": True})
    )
    db.commit()
    return updated
