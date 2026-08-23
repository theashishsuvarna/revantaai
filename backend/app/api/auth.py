import json

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.core.security import create_access_token, get_password_hash, verify_password
from backend.app.db.session import get_db
from backend.app.core.config import get_settings
from backend.app.models import IntakeSubmission, User
from backend.app.schemas.auth import AuthResponse, Token, UserCreate, UserLogin, UserOut
from backend.app.services.auth_service import find_user_by_identifier
from backend.app.services.intelligence_service import build_intake_company_intelligence

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup", response_model=AuthResponse)
def signup(payload: UserCreate, db: Session = Depends(get_db)) -> AuthResponse:
    normalized_email = payload.email.strip().lower()
    full_name = payload.full_name.strip()
    existing = db.scalar(select(User).where(User.email == normalized_email))
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    user = User(
        email=normalized_email,
        full_name=full_name,
        hashed_password=get_password_hash(payload.password),
    )
    db.add(user)
    db.flush()
    intelligence = build_intake_company_intelligence(payload.company_name)

    intake = IntakeSubmission(
        user_id=user.id,
        company_name=payload.company_name.strip(),
        category=str(intelligence["category"]),
        target_region="India",
        notes=payload.company_goal.strip(),
        company_intel_summary=str(intelligence["company_intel_summary"]),
        company_intel_source=str(intelligence["company_intel_source"]),
        company_intel_industry=str(intelligence["company_intel_industry"]),
        company_intel_products=json.dumps(list(intelligence["company_intel_products"]), ensure_ascii=True),
        company_intel_revenue_streams=json.dumps(list(intelligence["company_intel_revenue_streams"]), ensure_ascii=True),
        company_intel_positioning=str(intelligence["company_intel_positioning"]),
    )
    db.add(intake)
    db.commit()
    db.refresh(user)

    token = Token(access_token=create_access_token(subject=str(user.id)))
    return AuthResponse(token=token, user=UserOut.model_validate(user))


@router.post("/login", response_model=AuthResponse)
def login(payload: UserLogin, db: Session = Depends(get_db)) -> AuthResponse:
    settings = get_settings()
    user = find_user_by_identifier(db, payload.resolved_identifier, settings)
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username/email or password")

    token = Token(access_token=create_access_token(subject=str(user.id)))
    return AuthResponse(token=token, user=UserOut.model_validate(user))
