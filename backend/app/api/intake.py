from __future__ import annotations

import json
from typing import Any

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.api.deps import get_current_user
from backend.app.db.session import get_db
from backend.app.models import IntakeSubmission, User
from backend.app.schemas.intake import IntakePayload, IntakeRecordOut, IntakeSaveResponse
from backend.app.services.intelligence_service import build_intake_company_intelligence

router = APIRouter(prefix="/intake", tags=["intake"])


def encode_list(values: list[str]) -> str:
    return json.dumps(values, ensure_ascii=True)


def decode_list(value: str) -> list[str]:
    if not value:
        return []
    try:
        parsed = json.loads(value)
        if isinstance(parsed, list):
            return [str(item) for item in parsed if str(item).strip()]
    except Exception:
        pass
    return []


def to_payload(record: IntakeSubmission) -> IntakePayload:
    return IntakePayload(
        company_name=record.company_name,
        offering_type=record.offering_type,
        category=record.category,
        origin_region=record.origin_region,
        target_region=record.target_region,
        monthly_budget=record.monthly_budget,
        preferred_format=record.preferred_format,
        has_owned_plot=record.has_owned_plot,
        plot_area_sqft=record.plot_area_sqft,
        rental_budget=record.rental_budget,
        notes=record.notes,
        company_intel_summary=record.company_intel_summary,
        company_intel_source=record.company_intel_source,
        company_intel_industry=record.company_intel_industry,
        company_intel_products=decode_list(record.company_intel_products),
        company_intel_revenue_streams=decode_list(record.company_intel_revenue_streams),
        company_intel_positioning=record.company_intel_positioning,
    )


def to_out(record: IntakeSubmission) -> IntakeRecordOut:
    return IntakeRecordOut(
        id=record.id,
        user_id=record.user_id,
        payload=to_payload(record),
        created_at=record.created_at,
        updated_at=record.updated_at,
    )


@router.get("/current", response_model=IntakeRecordOut | None)
def get_current_intake(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> IntakeRecordOut | None:
    record = db.scalar(select(IntakeSubmission).where(IntakeSubmission.user_id == current_user.id))
    if not record:
        return None
    return to_out(record)


@router.put("/current", response_model=IntakeSaveResponse)
def save_intake(
    payload: IntakePayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> IntakeSaveResponse:
    existing = db.scalar(select(IntakeSubmission).where(IntakeSubmission.user_id == current_user.id))
    intelligence = build_intake_company_intelligence(payload.company_name)

    row_data: dict[str, Any] = {
        "company_name": payload.company_name.strip(),
        "offering_type": payload.offering_type.strip() or "product",
        "category": payload.category.strip() or str(intelligence["category"]),
        "origin_region": payload.origin_region.strip(),
        "target_region": payload.target_region.strip() or "India",
        "monthly_budget": payload.monthly_budget.strip(),
        "preferred_format": payload.preferred_format.strip() or "hybrid",
        "has_owned_plot": payload.has_owned_plot.strip() or "no",
        "plot_area_sqft": payload.plot_area_sqft.strip(),
        "rental_budget": payload.rental_budget.strip(),
        "notes": payload.notes.strip(),
        "company_intel_summary": payload.company_intel_summary.strip() or str(intelligence["company_intel_summary"]),
        "company_intel_source": payload.company_intel_source.strip() or str(intelligence["company_intel_source"]),
        "company_intel_industry": payload.company_intel_industry.strip() or str(intelligence["company_intel_industry"]),
        "company_intel_products": encode_list(payload.company_intel_products or list(intelligence["company_intel_products"])),
        "company_intel_revenue_streams": encode_list(payload.company_intel_revenue_streams or list(intelligence["company_intel_revenue_streams"])),
        "company_intel_positioning": payload.company_intel_positioning.strip() or str(intelligence["company_intel_positioning"]),
    }

    if existing:
        for key, value in row_data.items():
            setattr(existing, key, value)
        db.commit()
        db.refresh(existing)
        return IntakeSaveResponse(message="Intake updated successfully.", intake=to_out(existing))

    record = IntakeSubmission(user_id=current_user.id, **row_data)
    db.add(record)
    db.commit()
    db.refresh(record)
    return IntakeSaveResponse(message="Intake saved successfully. Edit mode enabled.", intake=to_out(record))
