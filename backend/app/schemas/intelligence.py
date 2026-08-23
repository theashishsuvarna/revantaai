from pydantic import BaseModel, Field


class BrandProfileOut(BaseModel):
    brand: str
    aliases: list[str]
    parent_company: str
    industry: str
    founded_year: int | None = None
    founders: list[str]
    headquarters: str
    what_it_makes: str
    top_products: list[str]
    revenue_streams: list[str]
    latest_metric_label: str
    latest_metric_value: str
    metric_period: str
    metric_note: str
    official_profile_url: str
    official_metric_url: str


class IndiaMacroMetricOut(BaseModel):
    metric_key: str
    label: str
    value: str
    period: str
    detail: str
    source_label: str
    source_url: str


class CityReferenceOut(BaseModel):
    city: str
    state: str
    launch_role: str
    format_bias: list[str]
    consumer_signal: str
    advisory_note: str
    fit_score: int | None = None


class MicroMarketOut(BaseModel):
    city: str
    state: str
    area_name: str
    launch_role: str
    ideal_format: str
    daypart: str
    fit_reason: str
    ideal_for: str
    locality_mode: str
    locality_note: str


class PartnerLeadOut(BaseModel):
    category: str
    search_area: str
    rationale: str
    primary_query: str
    primary_url: str
    secondary_query: str
    secondary_url: str


class CompanyQueryRequest(BaseModel):
    query: str = Field(min_length=2, max_length=4000)


class CompanyQueryResponse(BaseModel):
    query: str
    matched_brand: BrandProfileOut | None
    matched_business_type: str
    market_macro: list[IndiaMacroMetricOut]
    recommended_cities: list[CityReferenceOut]
    narrative: str
    confidence_label: str = ""
    direct_answer: str = ""
    bullets: list[str]
    focus_modules: list[str]
    launch_products: list[str]
    store_strategy: list[str]
    pricing_strategy: list[str]
    ambassador_suggestions: list[str]
    strategic_watchouts: list[str] = []
    next_moves: list[str] = []
    focus_city: str | None = None
    micro_markets: list[MicroMarketOut]
    locality_transparency_label: str = ""
    locality_transparency_note: str = ""
    partner_stack: list[PartnerLeadOut]
    suggested_follow_ups: list[str]
    source_urls: list[str]


class StrategyToolRequest(BaseModel):
    tool_slug: str = Field(min_length=2, max_length=80)
    query: str = Field(min_length=2, max_length=4000)


class WorkspaceToolRequest(BaseModel):
    tool_slug: str = Field(min_length=2, max_length=80)


class StrategyToolResponse(BaseModel):
    tool_slug: str
    title: str
    business_type: str
    product_focus: list[str]
    summary: str
    decision: str = ""
    insights: list[str]
    actions: list[str]
    watchouts: list[str] = []
    next_moves: list[str] = []
    focus_city: str | None = None
    micro_markets: list[MicroMarketOut]
    locality_transparency_label: str = ""
    locality_transparency_note: str = ""
    partner_stack: list[PartnerLeadOut]
    recommended_cities: list[CityReferenceOut]
    source_urls: list[str]


class WorkspaceChatRequest(BaseModel):
    query: str = Field(min_length=2, max_length=4000)


class ChatTurnOut(BaseModel):
    id: int
    company_name: str
    query_text: str
    response: CompanyQueryResponse
    created_at: str
