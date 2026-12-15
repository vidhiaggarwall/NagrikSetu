"""FastAPI application entry point with CIA-Triad security hardening."""

from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.middleware.base import BaseHTTPMiddleware

from app.api.v1 import api_router
from app.core.config import get_settings
from app.core.rate_limit import RateLimitMiddleware
from app.database.seed import run_seed
from app.database.session import SessionLocal


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Attach defensive security headers to every HTTP response."""

    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        settings = get_settings()

        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(self)"

        if request.url.path.startswith("/api/v1/auth/"):
            response.headers["Cache-Control"] = "no-store"

        if settings.app_env.lower() == "production":
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"

        return response


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Validate production security and seed core departments/admin."""
    settings = get_settings()
    settings.validate_production_security()
    Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
    db = SessionLocal()
    try:
        run_seed(db)
    finally:
        db.close()
    yield


def create_app() -> FastAPI:
    """Construct and configure the FastAPI application."""
    settings = get_settings()

    app = FastAPI(
        title=settings.app_name,
        version="1.0.0",
        docs_url="/docs" if settings.debug else None,
        redoc_url="/redoc" if settings.debug else None,
        openapi_url="/openapi.json" if settings.debug else None,
        lifespan=lifespan,
    )

    app.add_middleware(SecurityHeadersMiddleware)
    app.add_middleware(RateLimitMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )

    Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
    app.mount("/uploads", StaticFiles(directory=settings.upload_dir, html=False), name="uploads")

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(_request: Request, _exc: Exception) -> JSONResponse:
        return JSONResponse(
            status_code=500,
            content={"detail": "An unexpected internal error occurred. Please try again later."},
        )

    app.include_router(api_router, prefix=settings.api_v1_prefix)

    @app.api_route("/", methods=["GET", "HEAD"], tags=["health"])
    def root_index() -> dict:
        return {
            "service": settings.app_name,
            "status": "ok",
            "health": f"{settings.api_v1_prefix}/health",
        }

    @app.get("/health", tags=["health"])
    def root_health() -> dict:
        return {"status": "ok", "service": settings.app_name}

    return app


app = create_app()
