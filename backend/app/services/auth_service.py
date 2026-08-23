from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.core.config import Settings
from backend.app.core.security import get_password_hash, verify_password
from backend.app.models import User


def normalize_identifier(value: str | None) -> str:
    return (value or "").strip().lower()


def find_user_by_identifier(db: Session, identifier: str, settings: Settings) -> User | None:
    normalized = normalize_identifier(identifier)
    if not normalized:
        return None

    direct_email = db.scalar(select(User).where(User.email == normalized))
    if direct_email:
        return direct_email

    if normalized == normalize_identifier(settings.seed_admin_username):
        return db.scalar(select(User).where(User.email == normalize_identifier(settings.seed_admin_email)))

    if normalized == normalize_identifier(settings.seed_operator_username):
        return db.scalar(select(User).where(User.email == normalize_identifier(settings.seed_operator_email)))

    return db.scalar(select(User).where(User.email.like(f"{normalized}@%")))


def sync_seed_user(db: Session, *, email: str, full_name: str, password: str) -> None:
    normalized_email = normalize_identifier(email)
    normalized_name = full_name.strip()
    existing = db.scalar(select(User).where(User.email == normalized_email))

    if not existing:
        db.add(
            User(
                email=normalized_email,
                full_name=normalized_name,
                hashed_password=get_password_hash(password),
            )
        )
        db.commit()
        return

    updated = False

    if existing.full_name != normalized_name:
        existing.full_name = normalized_name
        updated = True

    if not verify_password(password, existing.hashed_password):
        existing.hashed_password = get_password_hash(password)
        updated = True

    if updated:
        db.commit()


def ensure_seed_users(db: Session, settings: Settings) -> None:
    sync_seed_user(
        db,
        email=settings.seed_admin_email,
        full_name=settings.seed_admin_full_name,
        password=settings.seed_admin_password,
    )
    sync_seed_user(
        db,
        email=settings.seed_operator_email,
        full_name=settings.seed_operator_full_name,
        password=settings.seed_operator_password,
    )
