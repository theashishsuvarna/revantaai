from datetime import datetime

from pydantic import BaseModel, Field


class IntakePayload(BaseModel):
    company_name: str = Field(default="", max_length=255)
    offering_type: str = Field(default="product", max_length=40)
    category: str = Field(default="", max_length=255)
    origin_region: str = Field(default="", max_length=255)
    target_region: str = Field(default="", max_length=255)
    monthly_budget: str = Field(default="", max_length=120)
    preferred_format: str = Field(default="hybrid", max_length=40)
    has_owned_plot: str = Field(default="no", max_length=10)
    plot_area_sqft: str = Field(default="", max_length=120)
    rental_budget: str = Field(default="", max_length=120)
    notes: str = Field(default="")
    company_intel_summary: str = Field(default="")
    company_intel_source: str = Field(default="", max_length=512)
    company_intel_industry: str = Field(default="", max_length=255)
    company_intel_products: list[str] = Field(default_factory=list)
    company_intel_revenue_streams: list[str] = Field(default_factory=list)
    company_intel_positioning: str = Field(default="")


class IntakeRecordOut(BaseModel):
    id: int
    user_id: int
    payload: IntakePayload
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class IntakeSaveResponse(BaseModel):
    message: str
    intake: IntakeRecordOut
