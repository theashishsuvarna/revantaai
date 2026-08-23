from functools import lru_cache
import os
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_SQLITE_PATH = BACKEND_ROOT / "data" / "revantaai.db"


class Settings(BaseSettings):
    app_name: str = "REVANTA AI API"
    api_prefix: str = "/api/v1"
    secret_key: str = "change-me-in-production"
    access_token_expire_minutes: int = 60 * 24
    algorithm: str = "HS256"
    database_url: str | None = None

    postgres_user: str = "revantaai"
    postgres_password: str = "revantaai"
    postgres_db: str = "revantaai"
    postgres_host: str = "localhost"
    postgres_port: int = 5432

    cors_origins: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://revantaai.vercel.app",
        "https://frontend-three-sand-73.vercel.app",
    ]
    cors_origin_regex: str = r"https://.*\.vercel\.app"
    seed_admin_email: str = "ashishsuvarna@revantaai.local"
    seed_admin_username: str = "ashishsuvarna"
    seed_admin_password: str = "Ash@123"
    seed_admin_full_name: str = "Ashish Suvarna"
    seed_operator_email: str = "operator@revantaai.local"
    seed_operator_username: str = "operator"
    seed_operator_password: str = "Demo@123"
    seed_operator_full_name: str = "REVANTA Operator"

    @staticmethod
    def _normalize_sqlalchemy_database_url(raw_url: str) -> str:
        value = raw_url.strip()
        if value.startswith("postgres://"):
            return f"postgresql+psycopg2://{value[len('postgres://'):]}"
        if value.startswith("postgresql://"):
            return f"postgresql+psycopg2://{value[len('postgresql://'):]}"
        return value

    @property
    def resolved_database_url(self) -> str | None:
        # Support common managed DB env names (Vercel Postgres/Neon/Supabase style).
        candidates = [
            self.database_url,
            os.getenv("DATABASE_URL"),
            os.getenv("POSTGRES_URL_NON_POOLING"),
            os.getenv("POSTGRES_URL"),
            os.getenv("POSTGRES_PRISMA_URL"),
            os.getenv("NEON_DATABASE_URL"),
        ]
        for candidate in candidates:
            if candidate and candidate.strip():
                return self._normalize_sqlalchemy_database_url(candidate)
        return None

    @property
    def sqlalchemy_database_url(self) -> str:
        resolved = self.resolved_database_url
        if resolved:
            return resolved

        if os.getenv("VERCEL"):
            sqlite_path = "/tmp/revantaai.db"
        else:
            sqlite_path = DEFAULT_SQLITE_PATH.resolve().as_posix()
        return f"sqlite+pysqlite:///{sqlite_path}"

    @property
    def persistence_mode(self) -> str:
        if self.resolved_database_url:
            return "durable_database_url"
        if os.getenv("VERCEL"):
            return "ephemeral_sqlite_tmp"
        return "local_sqlite_file"

    @property
    def postgres_database_url(self) -> str:
        return (
            f"postgresql+psycopg2://{self.postgres_user}:{self.postgres_password}"
            f"@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"
        )

    model_config = SettingsConfigDict(
        env_file=(str(BACKEND_ROOT / ".env"), ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
