from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field

from backend.app.models import BillingCycle, SubscriptionStatus


class SubscriptionActivateRequest(BaseModel):
    plan_id: str = Field(min_length=2, max_length=40)
    plan_name: str = Field(min_length=2, max_length=120)
    cycle: BillingCycle
    duration_months: int = Field(default=1, ge=1, le=60)
    base_amount: Decimal = Field(default=Decimal("0"), ge=0)
    gst_amount: Decimal = Field(default=Decimal("0"), ge=0)
    total_amount: Decimal = Field(default=Decimal("0"), ge=0)
    coupon_code: str | None = Field(default=None, max_length=40)
    discount_amount: Decimal | None = Field(default=None, ge=0)
    company_name: str = Field(default="Default Workspace", min_length=2, max_length=255)
    utr: str = Field(default="", min_length=2, max_length=120)
    auto_debit_enabled: bool = Field(default=False)
    auto_debit_day: int = Field(default=5, ge=1, le=28)
    upi_id: str = Field(default="9372169983@upi", min_length=3, max_length=120)


class SubscriptionAutoDebitUpdateRequest(BaseModel):
    enabled: bool
    day: int = Field(ge=1, le=28)


class SubscriptionOut(BaseModel):
    id: int
    user_id: int
    plan_id: str
    plan_name: str
    cycle: BillingCycle
    duration_months: int
    base_amount: Decimal
    gst_amount: Decimal
    total_amount: Decimal
    coupon_code: str | None
    discount_amount: Decimal | None
    company_name: str
    utr: str
    started_at: datetime
    ends_at: datetime
    status: SubscriptionStatus
    auto_debit_enabled: bool
    auto_debit_day: int
    upi_id: str

    model_config = {"from_attributes": True}


class SubscriptionActionResponse(BaseModel):
    message: str
    subscription: SubscriptionOut
