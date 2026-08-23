from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.api import auth, intake, intelligence, subscriptions
from backend.app.core.config import get_settings
from backend.app.db.session import SessionLocal, engine
from backend.app.models import Base
from backend.app.services.auth_service import ensure_seed_users

settings = get_settings()
app = FastAPI(title=settings.app_name, version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=settings.cors_origin_regex,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        ensure_seed_users(db, settings)


@app.get("/")
def healthcheck() -> dict[str, str]:
    return {
        "status": "ok",
        "service": "revantaai-backend",
        "persistence_mode": settings.persistence_mode,
    }


app.include_router(auth.router, prefix=settings.api_prefix)
app.include_router(subscriptions.router, prefix=settings.api_prefix)
app.include_router(intake.router, prefix=settings.api_prefix)
app.include_router(intelligence.router, prefix=settings.api_prefix)
