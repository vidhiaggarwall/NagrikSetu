"""Application settings loaded from environment variables."""

from functools import lru_cache
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

INSECURE_DEV_JWT_SECRET = "dev-only-insecure-secret-change-in-production"


class Settings(BaseSettings):
    """Typed application configuration."""

    app_name: str = "NagrikSetu API"
    app_env: str = "development"
    debug: bool = False
    api_v1_prefix: str = "/api/v1"

    database_url: str = "sqlite:///./nagriksetu_dev.db"

    jwt_secret_key: str = INSECURE_DEV_JWT_SECRET
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    upload_dir: str = "uploads"
    max_upload_size_mb: int = 5

    hf_api_token: str = ""
    ai_model_id: str = "google/vit-base-patch16-224"
    gemini_api_key: str = ""
    gemini_model_id: str = "gemini-3.5-flash-lite"

    admin_bootstrap_email: str = ""
    admin_bootstrap_password: str = ""

    rate_limit_enabled: bool = True

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> List[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    def validate_production_security(self) -> None:
        """Fail fast if production is started with insecure defaults."""
        if self.app_env.lower() == "production":
            if self.debug:
                raise RuntimeError("DEBUG must be false in production.")
            if (
                not self.jwt_secret_key
                or self.jwt_secret_key == INSECURE_DEV_JWT_SECRET
                or len(self.jwt_secret_key) < 32
            ):
                raise RuntimeError(
                    "JWT_SECRET_KEY must be a secure random string of at least 32 characters in production."
                )
            if "*" in self.cors_origin_list:
                raise RuntimeError("Wildcard CORS_ORIGINS ('*') is not permitted in production.")


@lru_cache
def get_settings() -> Settings:
    """Return cached settings instance."""
    return Settings()
