from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from enum import Enum

from sqlalchemy import DateTime, Enum as SAEnum, ForeignKey, Numeric, String, Text, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class BillingCycle(str, Enum):
    MONTHLY = "monthly"
    YEARLY = "yearly"


class SubscriptionStatus(str, Enum):
    ACTIVE = "active"
    EXPIRED = "expired"
    CANCELLED = "cancelled"


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    full_name: Mapped[str] = mapped_column(String(255))
    hashed_password: Mapped[str] = mapped_column(String(255))
    auto_order_enabled: Mapped[bool] = mapped_column(default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    subscription: Mapped[Subscription | None] = relationship(
        "Subscription",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )
    intake_submission: Mapped[IntakeSubmission | None] = relationship(
        "IntakeSubmission",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )
    chat_turns: Mapped[list[ChatTurn]] = relationship(
        "ChatTurn",
        back_populates="user",
        cascade="all, delete-orphan",
        order_by="ChatTurn.created_at",
    )


class Subscription(Base):
    __tablename__ = "subscriptions"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), unique=True, index=True)

    plan_id: Mapped[str] = mapped_column(String(40), index=True)
    plan_name: Mapped[str] = mapped_column(String(120))
    cycle: Mapped[BillingCycle] = mapped_column(SAEnum(BillingCycle), default=BillingCycle.MONTHLY)
    duration_months: Mapped[int] = mapped_column(default=1)

    base_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    gst_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    total_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    coupon_code: Mapped[str | None] = mapped_column(String(40), nullable=True)
    discount_amount: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)

    company_name: Mapped[str] = mapped_column(String(255), default="Default Workspace")
    utr: Mapped[str] = mapped_column(String(120), default="")
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    ends_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    status: Mapped[SubscriptionStatus] = mapped_column(SAEnum(SubscriptionStatus), default=SubscriptionStatus.ACTIVE)

    auto_debit_enabled: Mapped[bool] = mapped_column(default=False)
    auto_debit_day: Mapped[int] = mapped_column(default=5)
    upi_id: Mapped[str] = mapped_column(String(120), default="9372169983@upi")

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

    user: Mapped[User] = relationship("User", back_populates="subscription")


class IntakeSubmission(Base):
    __tablename__ = "intake_submissions"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), unique=True, index=True)

    company_name: Mapped[str] = mapped_column(String(255), default="")
    offering_type: Mapped[str] = mapped_column(String(40), default="product")
    category: Mapped[str] = mapped_column(String(255), default="")
    origin_region: Mapped[str] = mapped_column(String(255), default="")
    target_region: Mapped[str] = mapped_column(String(255), default="")
    monthly_budget: Mapped[str] = mapped_column(String(120), default="")
    preferred_format: Mapped[str] = mapped_column(String(40), default="hybrid")
    has_owned_plot: Mapped[str] = mapped_column(String(10), default="no")
    plot_area_sqft: Mapped[str] = mapped_column(String(120), default="")
    rental_budget: Mapped[str] = mapped_column(String(120), default="")
    notes: Mapped[str] = mapped_column(Text, default="")

    company_intel_summary: Mapped[str] = mapped_column(Text, default="")
    company_intel_source: Mapped[str] = mapped_column(String(512), default="")
    company_intel_industry: Mapped[str] = mapped_column(String(255), default="")
    company_intel_products: Mapped[str] = mapped_column(Text, default="")
    company_intel_revenue_streams: Mapped[str] = mapped_column(Text, default="")
    company_intel_positioning: Mapped[str] = mapped_column(Text, default="")

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

    user: Mapped[User] = relationship("User", back_populates="intake_submission")


class ChatTurn(Base):
    __tablename__ = "chat_turns"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    company_name: Mapped[str] = mapped_column(String(255), index=True, default="")
    query_text: Mapped[str] = mapped_column(Text)
    resolved_query: Mapped[str] = mapped_column(Text)
    response_json: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    user: Mapped[User] = relationship("User", back_populates="chat_turns")
