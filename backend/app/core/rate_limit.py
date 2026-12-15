"""Sliding-window rate limiting middleware for Availability & brute-force protection."""

from collections import defaultdict, deque
import threading
import time
from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.core.config import get_settings


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Per-IP sliding window rate limiter with stricter limits for auth and AI endpoints."""

    def __init__(self, app):
        super().__init__(app)
        self._buckets: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    @staticmethod
    def _client_ip(request: Request) -> str:
        forwarded = request.headers.get("x-forwarded-for")
        if forwarded:
            return forwarded.split(",")[0].strip()
        return request.client.host if request.client else "unknown"

    @staticmethod
    def _limit_for_path(path: str) -> tuple[str, int, int]:
        if path.startswith("/api/v1/auth/"):
            return ("auth", 20, 60)
        if path.startswith("/api/v1/ai/") or path == "/api/v1/complaints":
            return ("write", 30, 60)
        return ("general", 120, 60)

    async def dispatch(self, request: Request, call_next):
        settings = get_settings()
        if not settings.rate_limit_enabled:
            return await call_next(request)

        path = request.url.path
        if path in ("/health", "/api/v1/health"):
            return await call_next(request)

        bucket_name, max_requests, window_seconds = self._limit_for_path(path)
        key = f"{bucket_name}:{self._client_ip(request)}"
        now = time.monotonic()
        cutoff = now - window_seconds

        with self._lock:
            dq = self._buckets[key]
            while dq and dq[0] < cutoff:
                dq.popleft()
            if len(dq) >= max_requests:
                retry_after = max(int(dq[0] + window_seconds - now) + 1, 1)
                return JSONResponse(
                    status_code=429,
                    headers={"Retry-After": str(retry_after)},
                    content={"detail": "Too many requests. Please wait before trying again."},
                )
            dq.append(now)

        return await call_next(request)
