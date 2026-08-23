from __future__ import annotations

import calendar
from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.api.deps import get_current_user
from backend.app.db.session import get_db
from backend.app.models import BillingCycle, Subscription, SubscriptionStatus, User
from backend.app.schemas.subscription import (
    SubscriptionActionResponse,
    SubscriptionActivateRequest,
    SubscriptionAutoDebitUpdateRequest,
    SubscriptionOut,
)

router = APIRouter(prefix="/subscriptions", tags=["subscriptions"])


def add_months(start: datetime, months: int) -> datetime:
    base = start.astimezone(timezone.utc)
    month_index = base.month - 1 + months
    year = base.year + month_index // 12
    month = month_index % 12 + 1
    day = min(base.day, calendar.monthrange(year, month)[1])
    return base.replace(year=year, month=month, day=day)


def build_subscription_out(subscription: Subscription) -> SubscriptionOut:
    return SubscriptionOut.model_validate(subscription)


@router.get("/current", response_model=SubscriptionOut | None)
def get_current_subscription(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SubscriptionOut | None:
    subscription = db.scalar(select(Subscription).where(Subscription.user_id == current_user.id))
    if not subscription:
        return None
    return build_subscription_out(subscription)


@router.post("/activate", response_model=SubscriptionActionResponse)
def activate_subscription(
    payload: SubscriptionActivateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SubscriptionActionResponse:
    existing = db.scalar(select(Subscription).where(Subscription.user_id == current_user.id))
    now = datetime.now(timezone.utc)
    resolved_duration = max(1, int(payload.duration_months))
    end_at = add_months(now, resolved_duration)
    safe_cycle = payload.cycle if payload.cycle in (BillingCycle.MONTHLY, BillingCycle.YEARLY) else BillingCycle.MONTHLY
    safe_day = min(28, max(1, int(payload.auto_debit_day)))

    if existing:
        subscription = existing
        subscription.plan_id = payload.plan_id
        subscription.plan_name = payload.plan_name
        subscription.cycle = safe_cycle
        subscription.duration_months = resolved_duration
        subscription.base_amount = payload.base_amount
        subscription.gst_amount = payload.gst_amount
        subscription.total_amount = payload.total_amount
        subscription.coupon_code = payload.coupon_code.strip().upper() if payload.coupon_code else None
        subscription.discount_amount = payload.discount_amount
        subscription.company_name = payload.company_name.strip() or "Default Workspace"
        subscription.utr = payload.utr.strip().upper()
        subscription.started_at = now
        subscription.ends_at = end_at
        subscription.status = SubscriptionStatus.ACTIVE
        subscription.auto_debit_enabled = payload.auto_debit_enabled
        subscription.auto_debit_day = safe_day
        subscription.upi_id = payload.upi_id.strip() or "9372169983@upi"
    else:
        subscription = Subscription(
            user_id=current_user.id,
            plan_id=payload.plan_id,
            plan_name=payload.plan_name,
            cycle=safe_cycle,
            duration_months=resolved_duration,
            base_amount=payload.base_amount,
            gst_amount=payload.gst_amount,
            total_amount=payload.total_amount,
            coupon_code=payload.coupon_code.strip().upper() if payload.coupon_code else None,
            discount_amount=payload.discount_amount,
            company_name=payload.company_name.strip() or "Default Workspace",
            utr=payload.utr.strip().upper(),
            started_at=now,
            ends_at=end_at,
            status=SubscriptionStatus.ACTIVE,
            auto_debit_enabled=payload.auto_debit_enabled,
            auto_debit_day=safe_day,
            upi_id=payload.upi_id.strip() or "9372169983@upi",
        )
        db.add(subscription)

    db.commit()
    db.refresh(subscription)
    return SubscriptionActionResponse(message="Subscription activated and stored successfully.", subscription=build_subscription_out(subscription))


@router.patch("/auto-debit", response_model=SubscriptionActionResponse)
def update_auto_debit(
    payload: SubscriptionAutoDebitUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SubscriptionActionResponse:
    subscription = db.scalar(select(Subscription).where(Subscription.user_id == current_user.id))
    if not subscription:
        subscription = Subscription(
            user_id=current_user.id,
            plan_id="core",
            plan_name="Core",
            cycle=BillingCycle.MONTHLY,
            duration_months=1,
            base_amount=0,
            gst_amount=0,
            total_amount=0,
            company_name="Default Workspace",
            utr="AUTO-DEBIT-SETUP",
            started_at=datetime.now(timezone.utc),
            ends_at=add_months(datetime.now(timezone.utc), 1),
            status=SubscriptionStatus.ACTIVE,
            upi_id="9372169983@upi",
        )
        db.add(subscription)

    subscription.auto_debit_enabled = payload.enabled
    subscription.auto_debit_day = min(28, max(1, int(payload.day)))
    db.commit()
    db.refresh(subscription)
    return SubscriptionActionResponse(message="Auto-debit settings updated.", subscription=build_subscription_out(subscription))
