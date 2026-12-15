"""API v1 router registration."""

from fastapi import APIRouter

from app.api.v1.admin import router as admin_router
from app.api.v1.ai import router as ai_router
from app.api.v1.analytics import router as analytics_router
from app.api.v1.auth import router as auth_router
from app.api.v1.complaints import router as complaints_router
from app.api.v1.health import router as health_router
from app.api.v1.notifications import router as notifications_router
from app.api.v1.public import router as public_router

api_router = APIRouter()
api_router.include_router(health_router, tags=["health"])
api_router.include_router(auth_router, tags=["auth"])
api_router.include_router(complaints_router, tags=["complaints"])
api_router.include_router(notifications_router, tags=["notifications"])
api_router.include_router(public_router, tags=["public"])
api_router.include_router(admin_router, tags=["admin"])
api_router.include_router(analytics_router, tags=["analytics"])
api_router.include_router(ai_router, tags=["ai"])
