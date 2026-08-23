export type Subscription = {
  id: number;
  user_id: number;
  plan_id: string;
  plan_name: string;
  cycle: string;
  duration_months: number;
  base_amount: number;
  gst_amount: number;
  total_amount: number;
  coupon_code: string | null;
  discount_amount: number | null;
  company_name: string;
  utr: string;
  started_at: string;
  ends_at: string;
  status: string;
  auto_debit_enabled: boolean;
  auto_debit_day: number;
  upi_id: string;
};

export type SessionUser = {
  token: string;
  email: string;
  name: string;
};

export type IntakePayload = {
  company_name: string;
  offering_type: string;
  category: string;
  origin_region: string;
  target_region: string;
  monthly_budget: string;
  preferred_format: string;
  has_owned_plot: string;
  plot_area_sqft: string;
  rental_budget: string;
  notes: string;
  company_intel_summary: string;
  company_intel_source: string;
  company_intel_industry: string;
  company_intel_products: string[];
  company_intel_revenue_streams: string[];
  company_intel_positioning: string;
};

export type IntakeRecord = {
  id: number;
  user_id: number;
  payload: IntakePayload;
  created_at: string;
  updated_at: string;
};

export type BrandProfile = {
  brand: string;
  aliases: string[];
  parent_company: string;
  industry: string;
  founded_year: number | null;
  founders: string[];
  headquarters: string;
  what_it_makes: string;
  top_products: string[];
  revenue_streams: string[];
  latest_metric_label: string;
  latest_metric_value: string;
  metric_period: string;
  metric_note: string;
  official_profile_url: string;
  official_metric_url: string;
};

export type IndiaMacroMetric = {
  metric_key: string;
  label: string;
  value: string;
  period: string;
  detail: string;
  source_label: string;
  source_url: string;
};

export type CityReference = {
  city: string;
  state: string;
  launch_role: string;
  format_bias: string[];
  consumer_signal: string;
  advisory_note: string;
  fit_score?: number | null;
};

export type MicroMarket = {
  city: string;
  state: string;
  area_name: string;
  launch_role: string;
  ideal_format: string;
  daypart: string;
  fit_reason: string;
  ideal_for: string;
  locality_mode: string;
  locality_note: string;
};

export type PartnerLead = {
  category: string;
  search_area: string;
  rationale: string;
  primary_query: string;
  primary_url: string;
  secondary_query: string;
  secondary_url: string;
};

export type CompanyIntelligenceResponse = {
  query: string;
  matched_brand: BrandProfile | null;
  matched_business_type: string;
  market_macro: IndiaMacroMetric[];
  recommended_cities: CityReference[];
  narrative: string;
  confidence_label: string;
  direct_answer: string;
  bullets: string[];
  focus_modules: string[];
  launch_products: string[];
  store_strategy: string[];
  pricing_strategy: string[];
  ambassador_suggestions: string[];
  strategic_watchouts: string[];
  next_moves: string[];
  focus_city?: string | null;
  micro_markets: MicroMarket[];
  locality_transparency_label: string;
  locality_transparency_note: string;
  partner_stack: PartnerLead[];
  suggested_follow_ups: string[];
  source_urls: string[];
};

export type StrategyToolResponse = {
  tool_slug: string;
  title: string;
  business_type: string;
  product_focus: string[];
  summary: string;
  decision: string;
  insights: string[];
  actions: string[];
  watchouts: string[];
  next_moves: string[];
  focus_city?: string | null;
  micro_markets: MicroMarket[];
  locality_transparency_label: string;
  locality_transparency_note: string;
  partner_stack: PartnerLead[];
  recommended_cities: CityReference[];
  source_urls: string[];
};

export type ChatTurn = {
  id: number;
  company_name: string;
  query_text: string;
  response: CompanyIntelligenceResponse;
  created_at: string;
};
