from __future__ import annotations

from collections import Counter, defaultdict
from csv import DictReader
from functools import lru_cache
import json
from pathlib import Path
import re
from statistics import mean
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

from backend.app.schemas.intelligence import (
    BrandProfileOut,
    CityReferenceOut,
    CompanyQueryResponse,
    IndiaMacroMetricOut,
    MicroMarketOut,
    PartnerLeadOut,
    StrategyToolResponse,
)

PROJECT_ROOT = Path(__file__).resolve().parents[3]
DATASET_ROOT = PROJECT_ROOT / "datasets"
USER_AGENT = "REVANTA-AI/1.0"
DEFAULT_BUSINESS_TYPE = "Retail"
LOCAL_VENDOR_HINTS = [
    "vendor",
    "stall",
    "outlet",
    "counter",
    "khau galli",
    "vada pav",
    "non veg",
    "biryani",
    "kebab",
    "shawarma",
    "nightlife",
    "cocktail",
    "street food",
    "late night",
    "cafe",
    "coffee",
    "luxury showroom",
    "high street",
]

BUSINESS_TYPE_KEYWORDS = {
    "Automotive": ["automotive", "car", "cars", "vehicle", "vehicles", "mobility", "motorcycle", "motorcycles", "ev", "electric vehicle"],
    "Clothing": ["fashion", "clothing", "apparel", "wear", "sportswear", "luxury", "footwear"],
    "Restaurant": ["restaurant", "qsr", "food", "burger", "pizza", "chicken", "dining", "non veg", "biryani", "kebab", "shawarma", "grill", "seafood"],
    "Cafe": ["cafe", "coffee", "tea", "beverage"],
    "Electronics": ["electronics", "tech", "device", "smartphone", "consumer electronics", "mobile", "phone", "gadgets", "laptop"],
    "Retail": ["retail", "store", "home", "furniture", "beauty", "toys", "department", "lifestyle", "home decor", "department store"],
    "Salon": ["salon", "beauty service", "spa", "grooming"],
    "Bakery": ["bakery", "dessert", "pastry", "ice cream", "cakes", "cookies"],
    "Bar": ["bar", "pub", "cocktail", "nightlife", "lounge", "club"],
    "Gym": ["gym", "fitness", "wellness"],
    "Street Food": ["street food", "snack kiosk", "food truck", "vada pav", "chaat", "stall", "cart", "khau galli", "snack", "mohammed ali road", "bhendi bazaar", "rolls", "momos", "frankie"],
}

INDUSTRY_TO_BUSINESS_TYPE = {
    "automotive": "Automotive",
    "fashion": "Clothing",
    "sportswear": "Clothing",
    "qsr": "Restaurant",
    "restaurant": "Restaurant",
    "cafe": "Cafe",
    "home retail": "Retail",
    "retail": "Retail",
    "electronics": "Electronics",
    "beauty": "Salon",
    "fitness": "Gym",
}

FIT_DATASET_BY_BUSINESS_TYPE = {
    "Automotive": "Retail",
}

FORMAT_BIAS = {
    "Automotive": ["experience-centre", "flagship showroom", "high-street"],
    "Clothing": ["mall", "high-street", "flagship"],
    "Restaurant": ["high-street", "delivery-first", "mall"],
    "Cafe": ["high-street", "mall", "compact"],
    "Electronics": ["experience-centre", "mall", "high-street"],
    "Retail": ["mall", "high-street", "compact"],
    "Salon": ["high-street", "neighborhood", "premium studio"],
    "Bakery": ["high-street", "kiosk", "mall"],
    "Bar": ["nightlife district", "high-street", "destination"],
    "Gym": ["destination", "high-street", "membership cluster"],
    "Street Food": ["kiosk", "high-street", "transit"],
}

WEIGHTS = {
    "Automotive": {
        "Median_Income": 0.2,
        "GDP_Per_Capita": 0.18,
        "Brand_Adoption_Score": 0.16,
        "Retail_Demand_Score": 0.12,
        "Fuel_Consumption_Index": 0.1,
        "Cab_Usage_Index": 0.08,
        "Population_Density": 0.08,
        "Mall_Density": 0.08,
    },
    "Clothing": {
        "Retail_Demand_Score": 0.23,
        "Brand_Adoption_Score": 0.21,
        "Median_Income": 0.16,
        "Mall_Density": 0.12,
        "Youth_Population_Index": 0.11,
        "Festival_Spending_Index": 0.09,
        "Tourism_Index": 0.08,
    },
    "Restaurant": {
        "Retail_Demand_Score": 0.2,
        "Delivery_App_Usage_Index": 0.19,
        "Brand_Adoption_Score": 0.16,
        "Median_Income": 0.12,
        "Events_Crowd_Index": 0.11,
        "Nightlife_Index": 0.1,
        "Youth_Population_Index": 0.12,
    },
    "Cafe": {
        "Retail_Demand_Score": 0.18,
        "Median_Income": 0.16,
        "Network_Usage_Index": 0.14,
        "Wifi_Penetration_Index": 0.14,
        "Brand_Adoption_Score": 0.14,
        "Mall_Density": 0.1,
        "Youth_Population_Index": 0.14,
    },
    "Electronics": {
        "Median_Income": 0.18,
        "GDP_Per_Capita": 0.16,
        "Brand_Adoption_Score": 0.18,
        "Network_Usage_Index": 0.14,
        "Wifi_Penetration_Index": 0.12,
        "Retail_Demand_Score": 0.12,
        "Mall_Density": 0.1,
    },
    "Retail": {
        "Retail_Demand_Score": 0.22,
        "Brand_Adoption_Score": 0.19,
        "Median_Income": 0.16,
        "Mall_Density": 0.12,
        "Tourism_Index": 0.1,
        "Festival_Spending_Index": 0.1,
        "Youth_Population_Index": 0.11,
    },
    "Salon": {
        "Median_Income": 0.18,
        "Brand_Adoption_Score": 0.18,
        "Retail_Demand_Score": 0.16,
        "Youth_Population_Index": 0.14,
        "Mall_Density": 0.1,
        "Tourism_Index": 0.1,
        "Nightlife_Index": 0.14,
    },
    "Bakery": {
        "Retail_Demand_Score": 0.2,
        "Delivery_App_Usage_Index": 0.16,
        "Median_Income": 0.14,
        "Events_Crowd_Index": 0.12,
        "Tourism_Index": 0.12,
        "Festival_Spending_Index": 0.14,
        "Youth_Population_Index": 0.12,
    },
    "Bar": {
        "Median_Income": 0.18,
        "Nightlife_Index": 0.22,
        "Events_Crowd_Index": 0.16,
        "Tourism_Index": 0.14,
        "Brand_Adoption_Score": 0.12,
        "Retail_Demand_Score": 0.08,
        "Youth_Population_Index": 0.1,
    },
    "Gym": {
        "Median_Income": 0.18,
        "Brand_Adoption_Score": 0.16,
        "Youth_Population_Index": 0.18,
        "Network_Usage_Index": 0.12,
        "Retail_Demand_Score": 0.12,
        "Population_Density": 0.12,
        "Literacy_Rate": 0.12,
    },
    "Street Food": {
        "Retail_Demand_Score": 0.2,
        "Events_Crowd_Index": 0.18,
        "Tourism_Index": 0.16,
        "Delivery_App_Usage_Index": 0.12,
        "Population_Density": 0.12,
        "Festival_Spending_Index": 0.12,
        "Youth_Population_Index": 0.1,
    },
}

CITY_PRIORITY_RULES = {
    "Automotive": {
        "cities": {
            "Mumbai": 34,
            "Bengaluru": 30,
            "New Delhi": 31,
            "Pune": 26,
            "Chennai": 27,
            "Hyderabad": 16,
            "Ahmedabad": 14,
            "Gurugram": 14,
        },
        "area_types": {"metro": 8, "urban": 3},
        "tech_hub_bonus": 2,
    },
    "Clothing": {
        "cities": {"Mumbai": 34, "New Delhi": 34, "Bengaluru": 22, "Hyderabad": 10, "Pune": 14, "Chennai": 12},
        "area_types": {"metro": 8, "urban": 4, "tier-2": 2},
        "tech_hub_bonus": 0,
    },
    "Restaurant": {
        "cities": {"Mumbai": 18, "Bengaluru": 18, "Hyderabad": 16, "Pune": 15, "New Delhi": 15, "Chennai": 14},
        "area_types": {"metro": 6, "urban": 5, "tier-2": 2},
        "tech_hub_bonus": 0,
    },
    "Cafe": {
        "cities": {"Bengaluru": 34, "Mumbai": 30, "Pune": 20, "Hyderabad": 10, "New Delhi": 22, "Chennai": 12},
        "area_types": {"metro": 6, "urban": 4},
        "tech_hub_bonus": 3,
    },
    "Electronics": {
        "cities": {"Bengaluru": 22, "Hyderabad": 20, "New Delhi": 19, "Mumbai": 19, "Pune": 16, "Chennai": 16},
        "area_types": {"metro": 7, "urban": 3},
        "tech_hub_bonus": 3,
    },
    "Retail": {
        "cities": {"Mumbai": 25, "New Delhi": 26, "Bengaluru": 18, "Hyderabad": 14, "Pune": 13, "Chennai": 13},
        "area_types": {"metro": 7, "urban": 3, "tier-2": 1},
        "tech_hub_bonus": 0,
    },
}

TOOL_TITLES = {
    "market-sizing": "Market Sizing",
    "pricing-ladder": "Pricing Ladder",
    "location-planner": "Location Planner",
    "store-locator": "Store Locator",
    "plot-viewer": "Plot Viewer",
    "partner-network": "Partner Network",
    "localization-check": "Localization Check",
    "competitor-radar": "Competitor Radar",
    "rollout-simulator": "Rollout Simulator",
}

UNMATCHED_FOLLOW_UPS = [
    "Global automotive company entering India premium segment",
    "International fashion label expanding into tier-2 cities",
    "Quick-service restaurant chain planning South India rollout",
    "Non-veg food brand evaluating Mohammed Ali Road Mumbai",
    "Vada pav chain deciding between Dadar and Pune",
]

FOLLOW_UP_HINTS = [
    "there",
    "that city",
    "that area",
    "those areas",
    "that market",
    "same city",
    "same brand",
    "same company",
    "same launch",
    "what about",
    "what if",
    "how about",
    "and pricing",
    "and stores",
    "and products",
    "and expansion",
    "then what",
    "next step",
]


@lru_cache
def known_india_cities() -> tuple[str, ...]:
    cities = {
        str(row["city"])
        for row in load_business_fit_rows()
    } | {
        str(row["city"])
        for row in load_micro_market_rows()
    } | {
        str(row["city"])
        for row in load_street_smart_rows()
    }
    return tuple(sorted(cities, key=len, reverse=True))


def _split_pipe(value: str) -> list[str]:
    return [item.strip() for item in value.split("|") if item.strip()]


def _normalize(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", value.lower()).strip()


def _extract_context_value(query: str, label: str) -> str:
    match = re.search(rf"{label}\s*:\s*([^\n]+)", query, flags=re.IGNORECASE)
    if not match:
        return ""
    return match.group(1).strip(" .")


def _extract_city_from_text(text: str) -> str:
    haystack = _normalize(text)
    if not haystack:
        return ""
    for city in known_india_cities():
        if _normalize(city) in haystack:
            return city
    return ""


def _extract_requirement_city(text: str) -> str:
    haystack = _normalize(text)
    if not haystack:
        return ""

    scored: list[tuple[int, int, str]] = []
    for city in known_india_cities():
        city_key = _normalize(city)
        match = re.search(rf"(?:^|\s){re.escape(city_key)}(?:\s|$)", haystack)
        if not match:
            continue

        before = haystack[max(0, match.start() - 70):match.start()]
        score = 0
        if any(marker in before for marker in [" in ", " into ", " to ", " at ", " around ", " near ", " target ", " targeting "]):
            score += 60
        if any(marker in before for marker in ["grow", "expand", "launch", "open", "enter", "move", "moving", "shift"]):
            score += 35
        if any(marker in before for marker in ["workspace goal", "goal", "requirement", "user question"]):
            score += 30
        if any(marker in before for marker in ["company", "brand name", "company or brand"]):
            score -= 70
        if any(marker in before for marker in ["origin region", "from"]):
            score -= 30

        if score > 0:
            scored.append((score, match.start(), city))

    if not scored:
        return ""

    scored.sort(key=lambda item: (item[0], item[1]), reverse=True)
    return scored[0][2]


def _extract_requirement_target_city(query: str) -> str:
    fields = [
        _extract_context_value(query, "workspace goal"),
        _extract_context_value(query, "goal"),
        _extract_context_value(query, "requirement"),
        _extract_context_value(query, "user question"),
    ]
    for field in fields:
        city = _extract_requirement_city(field)
        if city:
            return city
    return _extract_requirement_city(query)


def _route_origin_target(query: str) -> tuple[str, str]:
    origin = _extract_city_from_text(_extract_context_value(query, "origin region"))
    target = _extract_city_from_text(_extract_context_value(query, "target region"))

    if origin and target:
        return origin, target

    haystack = _normalize(query)
    for left in known_india_cities():
        left_key = _normalize(left)
        if f"from {left_key} to " not in haystack:
            continue
        for right in known_india_cities():
            right_key = _normalize(right)
            if f"from {left_key} to {right_key}" in haystack:
                return left, right

    if not target:
        target = _extract_requirement_target_city(query)

    return origin, target


def _number(value: str) -> float:
    cleaned = (value or "").strip().replace(",", "")
    if not cleaned:
        return 0.0
    try:
        return float(cleaned)
    except ValueError:
        return 0.0


def _request_json(url: str) -> dict | None:
    request = Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
    try:
        with urlopen(request, timeout=6) as response:
            return json.loads(response.read().decode("utf-8"))
    except (HTTPError, URLError, TimeoutError, json.JSONDecodeError):
        return None


def _area_candidates(area_name: str) -> list[str]:
    normalized = _normalize(area_name)
    if not normalized:
        return []
    candidates = {normalized}
    parts = [piece.strip() for piece in re.split(r"[-/,]", normalized) if piece.strip()]
    for part in parts:
        candidates.add(part)
        words = part.split()
        if len(words) >= 2:
            candidates.add(" ".join(words[:2]))
        if words:
            candidates.add(words[0])
    return sorted((item for item in candidates if len(item) >= 4), key=len, reverse=True)


@lru_cache
def load_brand_profiles() -> tuple[BrandProfileOut, ...]:
    path = DATASET_ROOT / "company_search_knowledge.csv"
    with path.open("r", encoding="utf-8", newline="") as handle:
        reader = DictReader(handle)
        rows = [
            BrandProfileOut(
                brand=row["brand"].strip(),
                aliases=_split_pipe(row["aliases"]),
                parent_company=row["parent_company"].strip(),
                industry=row["industry"].strip(),
                founded_year=int(row["founded_year"]) if row["founded_year"].strip() else None,
                founders=_split_pipe(row["founders"]),
                headquarters=row["headquarters"].strip(),
                what_it_makes=row["what_it_makes"].strip(),
                top_products=_split_pipe(row["top_products"]),
                revenue_streams=_split_pipe(row["revenue_streams"]),
                latest_metric_label=row["latest_metric_label"].strip(),
                latest_metric_value=row["latest_metric_value"].strip(),
                metric_period=row["metric_period"].strip(),
                metric_note=row["metric_note"].strip(),
                official_profile_url=row["official_profile_url"].strip(),
                official_metric_url=row["official_metric_url"].strip(),
            )
            for row in reader
        ]
    return tuple(rows)


@lru_cache
def load_macro_metrics() -> tuple[IndiaMacroMetricOut, ...]:
    path = DATASET_ROOT / "india_market_macro_reference.csv"
    with path.open("r", encoding="utf-8", newline="") as handle:
        reader = DictReader(handle)
        rows = [
            IndiaMacroMetricOut(
                metric_key=row["metric_key"].strip(),
                label=row["label"].strip(),
                value=row["value"].strip(),
                period=row["period"].strip(),
                detail=row["detail"].strip(),
                source_label=row["source_label"].strip(),
                source_url=row["source_url"].strip(),
            )
            for row in reader
        ]
    return tuple(rows)


@lru_cache
def load_business_fit_rows() -> tuple[dict[str, object], ...]:
    path = DATASET_ROOT / "india_business_fit_signals.csv"
    with path.open("r", encoding="utf-8", newline="") as handle:
        reader = DictReader(handle)
        rows: list[dict[str, object]] = []
        for row in reader:
            rows.append(
                {
                    "state": row["Origin_State"].strip(),
                    "city": row["Origin_City"].strip(),
                    "business_type": row["Business_Type"].strip(),
                    "area_type": row["Area_Type"].strip(),
                    "tech_hub": row["Tech_Hub"].strip().lower() == "yes",
                    "Avg_Sqft_Rent_Price": _number(row["Avg_Sqft_Rent_Price"]),
                    "Literacy_Rate": _number(row["Literacy_Rate"]),
                    "Cab_Usage_Index": _number(row["Cab_Usage_Index"]),
                    "Fuel_Consumption_Index": _number(row["Fuel_Consumption_Index"]),
                    "Network_Usage_Index": _number(row["Network_Usage_Index"]),
                    "Wifi_Penetration_Index": _number(row["Wifi_Penetration_Index"]),
                    "Nightlife_Index": _number(row["Nightlife_Index"]),
                    "Events_Crowd_Index": _number(row["Events_Crowd_Index"]),
                    "Delivery_App_Usage_Index": _number(row["Delivery_App_Usage_Index"]),
                    "Festival_Spending_Index": _number(row["Festival_Spending_Index"]),
                    "GDP_Per_Capita": _number(row["GDP_Per_Capita"]),
                    "Population_Density": _number(row["Population_Density"]),
                    "Median_Income": _number(row["Median_Income"]),
                    "Retail_Demand_Score": _number(row["Retail_Demand_Score"]),
                    "Brand_Adoption_Score": _number(row["Brand_Adoption_Score"]),
                    "Tourism_Index": _number(row["Tourism_Index"]),
                    "Mall_Density": _number(row["Mall_Density"]),
                    "Youth_Population_Index": _number(row["Youth_Population_Index"]),
                }
            )
    return tuple(rows)


@lru_cache
def load_micro_market_rows() -> tuple[dict[str, object], ...]:
    path = DATASET_ROOT / "india_micro_market_reference.csv"
    with path.open("r", encoding="utf-8", newline="") as handle:
        reader = DictReader(handle)
        rows: list[dict[str, object]] = []
        for row in reader:
            rows.append(
                {
                    "city": row["city"].strip(),
                    "state": row["state"].strip(),
                    "business_type": row["business_type"].strip(),
                    "area_name": row["area_name"].strip(),
                    "priority": int(row["priority"].strip() or "0"),
                    "launch_role": row["launch_role"].strip(),
                    "ideal_format": row["ideal_format"].strip(),
                    "daypart": row["daypart"].strip(),
                    "fit_reason": row["fit_reason"].strip(),
                    "ideal_for": row["ideal_for"].strip(),
                    "locality_mode": "verified",
                    "locality_note": "This area comes from REVANTA's curated city locality reference layer.",
                }
            )
    return tuple(rows)


@lru_cache
def load_street_smart_rows() -> tuple[dict[str, object], ...]:
    path = DATASET_ROOT / "india_street_smart_reference.csv"
    with path.open("r", encoding="utf-8", newline="") as handle:
        reader = DictReader(handle)
        rows: list[dict[str, object]] = []
        for row in reader:
            rows.append(
                {
                    "city": row["city"].strip(),
                    "state": row["state"].strip(),
                    "business_type": row["business_type"].strip(),
                    "query_tags": _split_pipe(row["query_tags"]),
                    "area_name": row["area_name"].strip(),
                    "priority": int(row["priority"].strip() or "0"),
                    "launch_role": row["launch_role"].strip(),
                    "ideal_format": row["ideal_format"].strip(),
                    "daypart": row["daypart"].strip(),
                    "fit_reason": row["signal_reason"].strip(),
                    "ideal_for": row["ideal_for"].strip(),
                    "locality_mode": "verified",
                    "locality_note": "This area comes from REVANTA's curated street-smart locality layer.",
                }
            )
    return tuple(rows)


@lru_cache
def load_locality_templates() -> tuple[dict[str, object], ...]:
    path = DATASET_ROOT / "india_locality_templates.csv"
    with path.open("r", encoding="utf-8", newline="") as handle:
        reader = DictReader(handle)
        rows: list[dict[str, object]] = []
        for row in reader:
            rows.append(
                {
                    "area_type": row["area_type"].strip(),
                    "business_type": row["business_type"].strip(),
                    "area_label_template": row["area_label_template"].strip(),
                    "priority": int(row["priority"].strip() or "0"),
                    "launch_role": row["launch_role"].strip(),
                    "ideal_format": row["ideal_format"].strip(),
                    "daypart": row["daypart"].strip(),
                    "fit_reason": row["signal_reason"].strip(),
                    "ideal_for": row["ideal_for"].strip(),
                }
            )
    return tuple(rows)


def _query_tag_matches(haystack: str, tags: list[str]) -> int:
    score = 0
    for tag in tags:
        normalized_tag = _normalize(tag)
        if normalized_tag and normalized_tag in haystack:
            score += 1
    return score


def _matches_business_family(candidate_type: str, business_type: str) -> bool:
    candidate = candidate_type.lower()
    target = business_type.lower()
    fit_target = FIT_DATASET_BY_BUSINESS_TYPE.get(business_type, business_type).lower()
    if candidate in {target, fit_target}:
        return True
    if target in {"clothing", "retail"} and candidate in {"clothing", "retail"}:
        return True
    if target in {"restaurant", "street food", "bakery", "cafe"} and candidate in {"restaurant", "street food", "bakery", "cafe"}:
        return True
    return False


def locality_transparency(micro_markets: list[MicroMarketOut]) -> tuple[str, str]:
    if not micro_markets:
        return ("No locality layer yet", "REVANTA has not generated a city-area shortlist for this query yet.")

    modes = [item.locality_mode for item in micro_markets]
    verified_count = sum(1 for mode in modes if mode == "verified")
    inferred_count = sum(1 for mode in modes if mode == "inferred")

    if verified_count == len(modes):
        return (
            "Verified street-smart localities",
            "Every area shown here comes from REVANTA's curated locality reference layer for known Indian city pockets."
        )
    if inferred_count == len(modes):
        return (
            "REVANTA inferred localities",
            "These areas were generated from the India fit dataset and locality templates because exact curated street-level references are not yet available for this market."
        )
    return (
        "Mixed locality coverage",
        "This shortlist blends curated locality references with REVANTA inferred locality patterns to extend coverage beyond the hand-built street-smart dataset."
    )


def _fallback_micro_markets(focus_city: str, business_type: str, query: str, cities: list[CityReferenceOut], limit: int = 4) -> list[dict[str, object]]:
    city_map = {city.city.lower(): city for city in cities}
    city_row = city_map.get(focus_city.lower())
    if city_row is None:
        source = _aggregate_specific_city_row(focus_city, business_type) or _aggregate_specific_city_row(focus_city, DEFAULT_BUSINESS_TYPE)
        if source is None:
            return []
        city_row = CityReferenceOut(
            city=str(source["city"]),
            state=str(source["state"]),
            launch_role=_launch_role(str(source["area_type"]), 72),
            format_bias=FORMAT_BIAS.get(business_type, FORMAT_BIAS[DEFAULT_BUSINESS_TYPE]),
            consumer_signal=_top_city_signals(source, business_type if business_type in FORMAT_BIAS else DEFAULT_BUSINESS_TYPE),
            advisory_note="Fallback city reference generated from the India fit dataset.",
            fit_score=72,
        )

    haystack = _normalize(query)
    area_type_hint = "Urban"
    launch_role_text = city_row.launch_role.lower()
    if "flagship" in launch_role_text:
        area_type_hint = "Metro"
    elif "emerging" in launch_role_text:
        area_type_hint = "Tier-3"
    elif "pilot" in launch_role_text:
        area_type_hint = "Tier-2"
    elif "scale" in launch_role_text:
        area_type_hint = "Urban"

    if any(term in haystack for term in ["tier 3", "tier-3", "district town"]):
        area_type_hint = "Tier-3"
    elif any(term in haystack for term in ["village", "rural", "tehsil", "taluka", "mandi", "sub-district"]):
        area_type_hint = "Semi-Urban"

    templates = [
        row
        for row in load_locality_templates()
        if str(row["area_type"]).lower() == area_type_hint.lower() and _matches_business_family(str(row["business_type"]), business_type)
    ]
    if not templates:
        templates = [
            row
            for row in load_locality_templates()
            if _matches_business_family(str(row["business_type"]), business_type)
        ]

    ranked: list[tuple[float, dict[str, object]]] = []
    for row in templates:
        score = float(row["priority"])
        template_name = _normalize(str(row["area_label_template"]))
        if business_type == "Street Food" and any(term in haystack for term in ["village", "rural", "mandi", "weekly market"]):
            if "market" in _normalize(str(row["area_label_template"])) or "junction" in _normalize(str(row["area_label_template"])):
                score += 10
        if any(term in haystack for term in ["district town", "district", "town"]) and "district" in template_name:
            score += 10
        if any(term in haystack for term in ["village", "rural"]) and ("village" in template_name or "roadhead" in template_name):
            score += 14
        if any(term in haystack for term in ["tehsil", "taluka", "sub-district"]) and "tehsil" in template_name:
            score += 12
        ranked.append((score, row))

    ranked.sort(key=lambda item: item[0], reverse=True)
    output: list[dict[str, object]] = []
    for _, row in ranked[:limit]:
        output.append(
            {
                "city": city_row.city,
                "state": city_row.state,
                "area_name": str(row["area_label_template"]).format(city=city_row.city),
                "priority": row["priority"],
                "launch_role": row["launch_role"],
                "ideal_format": row["ideal_format"],
                "daypart": row["daypart"],
                "fit_reason": f"{row['fit_reason']} REVANTA inferred this locality pattern because exact street-level reference is not yet available for {city_row.city}.",
                "ideal_for": row["ideal_for"],
                "locality_mode": "inferred",
                "locality_note": f"REVANTA inferred this locality pattern from the India fit dataset and locality templates for {city_row.city}.",
            }
        )
    return output


def match_brand(query: str) -> BrandProfileOut | None:
    normalized_query = _normalize(query)
    if not normalized_query:
        return None

    best_match: BrandProfileOut | None = None
    best_score = 0

    for brand in load_brand_profiles():
        search_terms = [_normalize(brand.brand), *(_normalize(alias) for alias in brand.aliases)]
        search_terms = [term for term in search_terms if term]
        score = 0

        for term in search_terms:
            padded_query = f" {normalized_query} "
            padded_term = f" {term} "
            if normalized_query == term:
                score = max(score, 100 + len(term))
            elif padded_term in padded_query:
                score = max(score, 80 + len(term))
            elif term in normalized_query:
                score = max(score, 60 + len(term))

        if score > best_score:
            best_match = brand
            best_score = score

    return best_match


def _search_wikipedia_title(query: str) -> str | None:
    params = urlencode(
        {
            "action": "query",
            "list": "search",
            "srsearch": query,
            "utf8": 1,
            "format": "json",
            "srlimit": 1,
        }
    )
    data = _request_json(f"https://en.wikipedia.org/w/api.php?{params}")
    results = (data or {}).get("query", {}).get("search", [])
    if not results:
        return None
    return str(results[0].get("title") or "").strip() or None


def _fetch_wikipedia_summary(title: str) -> dict | None:
    return _request_json(f"https://en.wikipedia.org/api/rest_v1/page/summary/{quote(title)}")


def _fetch_wikibase_item(title: str) -> str | None:
    params = urlencode(
        {
            "action": "query",
            "prop": "pageprops",
            "titles": title,
            "format": "json",
        }
    )
    data = _request_json(f"https://en.wikipedia.org/w/api.php?{params}")
    pages = (data or {}).get("query", {}).get("pages", {})
    for page in pages.values():
        qid = page.get("pageprops", {}).get("wikibase_item")
        if qid:
            return str(qid)
    return None


def _fetch_wikidata_entity(qid: str) -> dict | None:
    data = _request_json(f"https://www.wikidata.org/wiki/Special:EntityData/{qid}.json")
    return (data or {}).get("entities", {}).get(qid)


def _fetch_labels(ids: list[str]) -> dict[str, str]:
    ids = [item for item in ids if item]
    if not ids:
        return {}
    params = urlencode(
        {
            "action": "wbgetentities",
            "ids": "|".join(ids[:50]),
            "props": "labels",
            "languages": "en",
            "format": "json",
        }
    )
    data = _request_json(f"https://www.wikidata.org/w/api.php?{params}")
    entities = (data or {}).get("entities", {})
    labels: dict[str, str] = {}
    for entity_id, entity in entities.items():
        value = entity.get("labels", {}).get("en", {}).get("value")
        if value:
            labels[entity_id] = str(value)
    return labels


def _claim_entity_ids(entity: dict | None, property_id: str, limit: int = 6) -> list[str]:
    if not entity:
        return []
    ids: list[str] = []
    for claim in entity.get("claims", {}).get(property_id, []):
        value = claim.get("mainsnak", {}).get("datavalue", {}).get("value", {})
        entity_id = value.get("id") if isinstance(value, dict) else None
        if entity_id:
            ids.append(str(entity_id))
        if len(ids) >= limit:
            break
    return ids


def _claim_string(entity: dict | None, property_id: str) -> str:
    if not entity:
        return ""
    claims = entity.get("claims", {}).get(property_id, [])
    if not claims:
        return ""
    value = claims[0].get("mainsnak", {}).get("datavalue", {}).get("value")
    return str(value).strip() if value else ""


def _claim_year(entity: dict | None, property_id: str) -> int | None:
    if not entity:
        return None
    claims = entity.get("claims", {}).get(property_id, [])
    if not claims:
        return None
    value = claims[0].get("mainsnak", {}).get("datavalue", {}).get("value", {})
    raw = value.get("time") if isinstance(value, dict) else None
    if not raw:
        return None
    match = re.search(r"([0-9]{4})", raw)
    return int(match.group(1)) if match else None


def _extract_products_from_text(text: str) -> list[str]:
    sentences = [item.strip() for item in re.split(r"[.;]", text) if item.strip()]
    markers = ["known for", "manufactures", "produces", "sells", "offers", "specializes in"]
    items: list[str] = []
    for sentence in sentences:
        lowered = sentence.lower()
        for marker in markers:
            if marker not in lowered:
                continue
            fragment = sentence[lowered.index(marker) + len(marker) :].strip(" :-")
            parts = [piece.strip(" .") for piece in re.split(r",| and | including ", fragment) if piece.strip()]
            for part in parts:
                if 2 < len(part) < 80 and part not in items:
                    items.append(part)
            if items:
                return items[:6]
    return []


def lookup_public_company(query: str) -> BrandProfileOut | None:
    title = _search_wikipedia_title(query)
    if not title:
        return None

    summary = _fetch_wikipedia_summary(title)
    if not summary:
        return None

    qid = _fetch_wikibase_item(title)
    entity = _fetch_wikidata_entity(qid) if qid else None
    entity_ids = (
        _claim_entity_ids(entity, "P112")
        + _claim_entity_ids(entity, "P159")
        + _claim_entity_ids(entity, "P452")
        + _claim_entity_ids(entity, "P749")
        + _claim_entity_ids(entity, "P1056")
    )
    labels = _fetch_labels(entity_ids)

    founders = [labels[item] for item in _claim_entity_ids(entity, "P112") if item in labels]
    headquarters = next((labels[item] for item in _claim_entity_ids(entity, "P159", limit=1) if item in labels), "")
    industry = next((labels[item] for item in _claim_entity_ids(entity, "P452", limit=1) if item in labels), "")
    parent_company = next((labels[item] for item in _claim_entity_ids(entity, "P749", limit=1) if item in labels), "")
    products = [labels[item] for item in _claim_entity_ids(entity, "P1056") if item in labels]
    extract = str(summary.get("extract") or "").strip()
    description = str(summary.get("description") or "").strip()
    official_website = _claim_string(entity, "P856")
    wikipedia_url = str(summary.get("content_urls", {}).get("desktop", {}).get("page") or "")
    top_products = products[:6] or _extract_products_from_text(extract)
    what_it_makes = description or (extract.split(".")[0] if extract else "")

    if not what_it_makes:
        what_it_makes = f"Public company profile for {title}"

    return BrandProfileOut(
        brand=str(summary.get("title") or title).strip(),
        aliases=[],
        parent_company=parent_company or "Independent public reference",
        industry=industry or (description or "Company").title(),
        founded_year=_claim_year(entity, "P571"),
        founders=founders[:5],
        headquarters=headquarters or "Public reference not structured",
        what_it_makes=what_it_makes,
        top_products=top_products[:6],
        revenue_streams=[],
        latest_metric_label="Live company lookup",
        latest_metric_value="Wikipedia and Wikidata public references",
        metric_period="Current public lookup",
        metric_note="Structured from public company reference APIs.",
        official_profile_url=official_website or wikipedia_url,
        official_metric_url=(f"https://www.wikidata.org/wiki/{qid}" if qid else wikipedia_url),
    )


def infer_business_type(query: str, brand: BrandProfileOut | None) -> str:
    text_parts = [query]
    if brand:
        text_parts.extend(
            [
                brand.industry,
                brand.what_it_makes,
                " ".join(brand.top_products),
                brand.parent_company,
            ]
        )

    haystack = _normalize(" ".join(text_parts))

    best_street_match = ("", 0)
    for row in load_street_smart_rows():
        match_score = _query_tag_matches(haystack, list(row["query_tags"]))
        if match_score > best_street_match[1]:
            best_street_match = (str(row["business_type"]), match_score)
    if best_street_match[1] >= 2:
        return best_street_match[0]

    for row in load_micro_market_rows():
        if any(candidate in haystack for candidate in _area_candidates(str(row["area_name"]))):
            return str(row["business_type"])

    if brand:
        direct_industry = INDUSTRY_TO_BUSINESS_TYPE.get(_normalize(brand.industry))
        if direct_industry:
            return direct_industry

    best_match = DEFAULT_BUSINESS_TYPE
    best_score = 0
    for business_type, keywords in BUSINESS_TYPE_KEYWORDS.items():
        score = 0
        for keyword in keywords:
            normalized_keyword = _normalize(keyword)
            if normalized_keyword and normalized_keyword in haystack:
                score += 3 + len(normalized_keyword.split())
        if business_type.lower() in haystack:
            score += 8
        if score > best_score:
            best_match = business_type
            best_score = score

    return best_match


def infer_focus_modules(query: str) -> list[str]:
    haystack = _normalize(query)
    modules: list[str] = []

    checks = [
        ("company", ["founder", "founded", "headquarter", "headquarters", "about", "company", "revenue"]),
        ("products", ["product", "products", "model", "models", "sku", "sell", "service", "services", "offer", "makes"]),
        ("stores", ["store", "stores", "showroom", "showrooms", "city", "cities", "location", "launch", "expand", "where"]),
        ("pricing", ["price", "pricing", "cost", "discount", "margin", "ladder", "ticket size", "price point"]),
        ("ambassador", ["ambassador", "celebrity", "celeb", "actor", "actors", "sport", "sports", "athlete", "player", "influencer"]),
    ]

    for module, terms in checks:
        if any(term in haystack for term in terms):
            modules.append(module)

    if not modules:
        return ["company", "products", "stores", "pricing"]

    ordered = []
    for module in modules + ["company", "products", "stores", "pricing"]:
        if module not in ordered:
            ordered.append(module)
    return ordered


def infer_primary_intent(query: str, focus_modules: list[str]) -> str:
    haystack = _normalize(query)
    intent_checks = [
        ("ambassador", ["ambassador", "celebrity", "celeb", "actor", "actors", "sport", "sports", "athlete", "player", "influencer"]),
        ("pricing", ["price", "pricing", "cost", "discount", "margin", "ladder", "ticket size", "price point"]),
        ("stores", ["store", "stores", "showroom", "showrooms", "city", "cities", "location", "launch", "expand", "where", "area", "areas", "street", "micro market"]),
        ("products", ["product", "products", "model", "models", "sku", "sell", "service", "services", "offer", "offers", "makes"]),
        ("company", ["founder", "founded", "headquarter", "headquarters", "about", "company", "revenue", "parent", "industry"]),
    ]
    for intent, keywords in intent_checks:
        if any(keyword in haystack for keyword in keywords):
            return intent
    if focus_modules:
        return focus_modules[0]
    return "general"


def resolve_workspace_query(raw_query: str, company_name: str, goal: str) -> str:
    text = raw_query.strip()
    if not text:
        return ""

    normalized_text = _normalize(text)
    normalized_company = _normalize(company_name)
    looks_like_fresh_brief = any(
        marker in normalized_text
        for marker in ["company", "brand", "chain", "label", "vendor", "stall", "restaurant", "cafe", "outlet"]
    )

    if company_name and normalized_company and normalized_company not in normalized_text and not looks_like_fresh_brief:
        goal_part = f"Workspace goal: {goal.strip()}. " if goal.strip() else ""
        return f"{company_name}. {goal_part}User question: {text}"

    return text


def intake_context_lines(intake: object | None) -> list[str]:
    if intake is None:
        return []

    lines: list[str] = []

    def value(name: str) -> str:
        raw = getattr(intake, name, "")
        return str(raw).strip()

    if value("company_name"):
        lines.append(f"Company: {value('company_name')}")
    if value("company_intel_industry"):
        lines.append(f"Verified industry: {value('company_intel_industry')}")
    elif value("category"):
        lines.append(f"Category: {value('category')}")
    if value("offering_type"):
        lines.append(f"Offering type: {value('offering_type')}")
    if value("origin_region"):
        lines.append(f"Origin region: {value('origin_region')}")
    if value("target_region"):
        lines.append(f"Target region: {value('target_region')}")
    if value("monthly_budget"):
        lines.append(f"Monthly budget: {value('monthly_budget')}")
    if value("preferred_format"):
        lines.append(f"Preferred format: {value('preferred_format')}")
    if value("has_owned_plot"):
        lines.append(f"Owned plot: {value('has_owned_plot')}")
    if value("plot_area_sqft"):
        lines.append(f"Plot area sqft: {value('plot_area_sqft')}")
    if value("rental_budget"):
        lines.append(f"Rental budget: {value('rental_budget')}")
    if value("notes"):
        lines.append(f"Workspace goal: {value('notes')}")
    if value("company_intel_positioning"):
        lines.append(f"Positioning: {value('company_intel_positioning')}")
    if value("company_intel_products"):
        try:
            parsed = json.loads(value("company_intel_products"))
            if isinstance(parsed, list) and parsed:
                lines.append(f"Actual offers: {', '.join(str(item) for item in parsed[:8])}")
        except json.JSONDecodeError:
            pass

    return lines


def build_workspace_context_query(raw_query: str, intake: object | None) -> str:
    base = raw_query.strip()
    if not base:
        return ""

    context = intake_context_lines(intake)
    if not context:
        return base

    return f"{base}\n" + "\n".join(context)


def _query_looks_like_follow_up(raw_query: str) -> bool:
    text = _normalize(raw_query)
    if not text:
        return False
    if len(text.split()) <= 7:
        return True
    return any(marker in text for marker in FOLLOW_UP_HINTS)


def _conversation_memory_lines(recent_turns: list[dict[str, object]]) -> list[str]:
    lines: list[str] = []
    companies: list[str] = []
    business_types: list[str] = []
    cities: list[str] = []
    areas: list[str] = []
    products: list[str] = []
    modules: list[str] = []

    for turn in recent_turns[-6:]:
        response = turn.get("response", {})
        if not isinstance(response, dict):
            continue

        matched_brand = response.get("matched_brand")
        if isinstance(matched_brand, dict):
            brand_name = str(matched_brand.get("brand", "")).strip()
            if brand_name:
                companies.append(brand_name)
            top_products = matched_brand.get("top_products")
            if isinstance(top_products, list):
                products.extend(str(item).strip() for item in top_products[:3] if str(item).strip())

        business_type = str(response.get("matched_business_type", "")).strip()
        if business_type:
            business_types.append(business_type)

        focus_city = str(response.get("focus_city", "")).strip()
        if focus_city:
            cities.append(focus_city)

        micro_markets = response.get("micro_markets")
        if isinstance(micro_markets, list):
            for item in micro_markets[:3]:
                if isinstance(item, dict):
                    area_name = str(item.get("area_name", "")).strip()
                    if area_name:
                        areas.append(area_name)

        focus_modules = response.get("focus_modules")
        if isinstance(focus_modules, list):
            modules.extend(str(item).strip() for item in focus_modules[:4] if str(item).strip())

        launch_products = response.get("launch_products")
        if isinstance(launch_products, list):
            products.extend(str(item).strip() for item in launch_products[:3] if str(item).strip())

    if companies:
        lines.append(f"Conversation company memory: {Counter(companies).most_common(1)[0][0]}")
    if business_types:
        lines.append(f"Conversation business type memory: {Counter(business_types).most_common(1)[0][0]}")
    if cities:
        city_list = ", ".join(item for item, _ in Counter(cities).most_common(3))
        lines.append(f"Conversation city memory: {city_list}")
    if areas:
        area_list = ", ".join(item for item, _ in Counter(areas).most_common(4))
        lines.append(f"Conversation area memory: {area_list}")
    if products:
        product_list = ", ".join(item for item, _ in Counter(products).most_common(5))
        lines.append(f"Conversation product memory: {product_list}")
    if modules:
        module_list = ", ".join(item for item, _ in Counter(modules).most_common(4))
        lines.append(f"Conversation focus memory: {module_list}")
    return lines


def build_conversation_context_query(raw_query: str, intake: object | None, recent_turns: list[dict[str, object]] | None) -> str:
    base = build_workspace_context_query(raw_query, intake)
    if not recent_turns:
        return base
    if not _query_looks_like_follow_up(raw_query):
        return base

    latest = recent_turns[-1]
    context_lines: list[str] = []
    last_question = str(latest.get("query_text", "")).strip()
    if last_question:
        context_lines.append(f"Previous question: {last_question}")

    response = latest.get("response", {})
    if isinstance(response, dict):
        matched_brand = response.get("matched_brand")
        if isinstance(matched_brand, dict):
            brand_name = str(matched_brand.get("brand", "")).strip()
            if brand_name:
                context_lines.append(f"Previous company: {brand_name}")
            top_products = matched_brand.get("top_products")
            if isinstance(top_products, list) and top_products:
                context_lines.append(f"Previous product set: {', '.join(str(item) for item in top_products[:5])}")

        business_type = str(response.get("matched_business_type", "")).strip()
        if business_type:
            context_lines.append(f"Previous business type: {business_type}")

        focus_city = str(response.get("focus_city", "")).strip()
        if focus_city:
            context_lines.append(f"Previous lead city: {focus_city}")

        micro_markets = response.get("micro_markets")
        if isinstance(micro_markets, list) and micro_markets:
            areas = [str(item.get("area_name", "")).strip() for item in micro_markets[:3] if isinstance(item, dict)]
            areas = [item for item in areas if item]
            if areas:
                context_lines.append(f"Previous lead areas: {', '.join(areas)}")

        launch_products = response.get("launch_products")
        if isinstance(launch_products, list) and launch_products:
            context_lines.append(f"Previous launch products: {', '.join(str(item) for item in launch_products[:5])}")

        focus_modules = response.get("focus_modules")
        if isinstance(focus_modules, list) and focus_modules:
            context_lines.append(f"Previous discussion focus: {', '.join(str(item) for item in focus_modules[:4])}")

    for line in _conversation_memory_lines(recent_turns):
        if line not in context_lines:
            context_lines.append(line)

    if not context_lines:
        return base

    return f"{base}\n" + "\n".join(context_lines)


def build_workspace_tool_query(tool_slug: str, intake: object | None) -> str:
    company_name = ""
    target_region = ""
    origin_region = ""
    if intake is not None:
        company_name = str(getattr(intake, "company_name", "")).strip()
        target_region = str(getattr(intake, "target_region", "")).strip()
        origin_region = str(getattr(intake, "origin_region", "")).strip()

    route_clause = ""
    if origin_region and target_region:
        route_clause = f" for the move from {origin_region} to {target_region}"
    elif target_region:
        route_clause = f" for the target market {target_region}"

    tool_prompts = {
        "market-sizing": f"Predict the single strongest India launch city{route_clause} for {company_name or 'the active company'}, explain why it wins, and rank the next city options.",
        "pricing-ladder": f"Build the India price ladder{route_clause} for {company_name or 'the active company'} using the saved company context and actual products.",
        "location-planner": f"Pick the best launch city{route_clause} for {company_name or 'the active company'} and define the first city sequence after that.",
        "store-locator": f"Choose the best India city{route_clause} for {company_name or 'the active company'} and identify the exact micro-markets where the first store should open.",
        "plot-viewer": f"Find the best city and exact areas{route_clause} where {company_name or 'the active company'} should inspect larger-format sites or destination real estate.",
        "partner-network": f"Build the local execution stack{route_clause} for {company_name or 'the active company'} in the best predicted city and exact launch area.",
        "localization-check": f"Decide how {company_name or 'the active company'} should localize its offer, communication, and support assortment{route_clause} for India.",
        "competitor-radar": f"Map the strongest India city{route_clause} and compare how {company_name or 'the active company'} should position against local competition there.",
        "rollout-simulator": f"Design the first India rollout path{route_clause} for {company_name or 'the active company'} starting from the best city and exact local area.",
    }
    base = tool_prompts.get(tool_slug, f"Build the next India strategy step for {company_name or 'the active company'}.")
    return build_workspace_context_query(base, intake)


def recommended_launch_products(brand: BrandProfileOut | None, business_type: str, query: str = "") -> list[str]:
    if brand and brand.top_products:
        return brand.top_products[:5]

    haystack = _normalize(query)

    if business_type == "Street Food":
        if any(term in haystack for term in ["vada pav", "pav", "shivaji park", "dadar"]):
            return ["Classic vada pav", "Cheese vada pav", "Grilled snack variants", "Masala beverage attach"][:5]
        if any(term in haystack for term in ["biryani", "kebab", "shawarma", "non veg", "late night", "mohammed ali road"]):
            return ["Kebab platters", "Biryani bowls", "Rolls and wraps", "Late-night combos"][:5]
        if any(term in haystack for term in ["chaat", "snack", "khau galli", "momo", "frankie"]):
            return ["Hero snack item", "Portable combo", "Impulse add-on", "Beverage attach"][:5]

    if business_type == "Bar" and any(term in haystack for term in ["cocktail", "premium", "lounge"]):
        return ["Signature cocktails", "Premium spirits", "Bar bites", "Weekend event menus"][:5]

    if business_type == "Cafe" and any(term in haystack for term in ["founder", "startup", "work", "meeting"]):
        return ["Espresso beverages", "Cold brew lineup", "All-day coffee combos", "Grab-and-go food pairings"][:5]

    defaults = {
        "Automotive": ["Entry SUV", "Core SUV", "Executive sedan", "EV halo model"],
        "Clothing": ["Hero apparel line", "Core essentials", "Seasonal capsule", "Accessory attach"],
        "Cafe": ["Signature beverages", "Cold lineup", "Food pairings", "Grab-and-go items"],
        "Restaurant": ["Hero meals", "Value combos", "Localized support items", "Beverage upsell"],
        "Retail": ["Destination category", "Core traffic products", "Seasonal add-ons", "High-margin support SKUs"],
    }
    return defaults.get(business_type, ["Core launch assortment", "Hero category", "Support range"])[:5]


def store_strategy_lines(brand: BrandProfileOut | None, business_type: str, cities: list[CityReferenceOut]) -> list[str]:
    company_name = brand.brand if brand else "The company"
    if not cities:
        return [f"Use one flagship city first for {company_name}, then scale only after the first cluster performs."]

    first = cities[0]
    second = cities[1] if len(cities) > 1 else None
    third = cities[2] if len(cities) > 2 else None
    first_format = first.format_bias[0] if first.format_bias else "high-street"

    lines = [
        f"Open the first flagship in {first.city} using a {first_format} format because it is the strongest current fit for {business_type.lower()} demand.",
    ]
    if second:
        lines.append(f"Use {second.city} as the second-wave support market after the first city reaches conversion and payback targets.")
    if third:
        lines.append(f"Keep {third.city} as the next scale cluster instead of opening too many cities at once.")

    if business_type == "Automotive":
        lines.append("Lead with experience-led showrooms and test-drive-heavy catchments before adding smaller satellite sales points.")
    elif business_type in {"Clothing", "Retail"}:
        lines.append("Keep flagship visibility in premium catchments and use smaller support stores only after assortment fit is proven.")
    elif business_type in {"Cafe", "Restaurant"}:
        lines.append("Use one flagship format and one lower-capex support format so throughput can be validated before wider rollout.")
    return lines


def pricing_strategy_lines(brand: BrandProfileOut | None, business_type: str, products: list[str]) -> list[str]:
    hero = products[0] if products else "hero offer"
    support = products[1] if len(products) > 1 else "support offer"

    templates = {
        "Automotive": [
            f"Keep {hero} as the traffic-driving premium model and use financing plus ownership programs instead of visible discounting.",
            f"Use {support} as the volume bridge between aspiration and premium retention.",
            "Price metro launches against premium German and Japanese alternatives city by city, not with one flat national assumption.",
        ],
        "Clothing": [
            f"Keep {hero} as the hero band and use {support} for repeat purchase depth.",
            "Build entry, hero, and premium ladders before launch and cap heavy discounting in the first season.",
            "Benchmark pricing separately for metro and upper tier-2 clusters.",
        ],
        "Cafe": [
            f"Keep {hero} as the signature premium pull and use {support} for repeat frequency.",
            "Anchor prices around premium urban spend bands and localize support items below the hero tier.",
            "Avoid overloading the first menu with too many low-ticket products.",
        ],
        "Restaurant": [
            f"Use {hero} as the hero product and {support} as the attach-item or combo driver.",
            "Create value, core, and premium combo architecture before launch.",
            "Price delivery and dine-in channels with separate margin guardrails.",
        ],
        "Retail": [
            f"Use {hero} as the destination line and {support} as the conversion support layer.",
            "Keep visible price integrity in flagship stores and use controlled promotional windows only.",
            "Separate traffic products from margin products before final India pricing.",
        ],
    }
    return templates.get(
        business_type,
        [
            f"Use {hero} as the hero product and {support} as the support conversion layer.",
            "Create entry, hero, and premium bands before launch.",
            "Benchmark prices city by city instead of using one generic India price.",
        ],
    )


def ambassador_suggestions(brand: BrandProfileOut | None, business_type: str) -> list[str]:
    company_name = brand.brand if brand else "the brand"
    candidate_map = {
        "Automotive": [
            f"Hrithik Roshan - premium, performance-led screen presence for {company_name}.",
            f"Neeraj Chopra - precision, discipline, and global athlete credibility for {company_name}.",
            f"Ranbir Kapoor - urban premium appeal for younger aspirational luxury buyers.",
        ],
        "Clothing": [
            f"Deepika Padukone - premium fashion authority with global recall for {company_name}.",
            f"Kiara Advani - modern urban appeal for upscale fashion positioning.",
            f"Ranveer Singh - high-visibility style-led campaigns if the brand wants louder market entry.",
        ],
        "Cafe": [
            f"Virat Kohli - premium mass appeal with strong urban relevance for {company_name}.",
            f"Shraddha Kapoor - approachable urban fit for repeat-consumption lifestyle branding.",
            f"KL Rahul - calm premium image for upscale cafe positioning.",
        ],
        "Restaurant": [
            f"Ranveer Singh - high-energy launch visibility for {company_name}.",
            f"Rashmika Mandanna - pan-India warmth and broad recall for food-led brands.",
            f"Hardik Pandya - youthful, fast-moving mass-premium fit for expansion campaigns.",
        ],
        "Retail": [
            f"Alia Bhatt - premium-modern fit for urban household and lifestyle categories.",
            f"MS Dhoni - trust-led, broad India credibility for scaled retail rollout.",
            f"Kareena Kapoor Khan - premium lifestyle authority for high-aspiration positioning.",
        ],
    }
    base = candidate_map.get(
        business_type,
        [
            f"Choose one premium actor, one sports icon, and one urban digital celebrity aligned to {company_name}'s target buyer.",
        ],
    )
    return [*base, "Treat these as fit candidates, not signed endorsements. Final selection should depend on budget, availability, and image overlap."]


def confidence_label(brand: BrandProfileOut | None, cities: list[CityReferenceOut], micro_markets: list[MicroMarketOut]) -> str:
    if brand and cities and micro_markets and all(item.locality_mode == "verified" for item in micro_markets):
        return "High confidence"
    if brand and cities:
        return "Good confidence"
    if cities and micro_markets:
        return "Moderate confidence"
    if cities:
        return "Directional confidence"
    return "Low confidence"


def strategic_watchouts(
    business_type: str,
    focus_city: str | None,
    locality_label: str,
    products: list[str],
    query: str = "",
) -> list[str]:
    city_text = focus_city or "the lead city"
    origin_city, target_city = _route_origin_target(query)
    watchouts: list[str] = []

    common = [
        f"Do not scale outside {city_text} until the first micro-market shows stable conversion, repeat demand, and payback discipline.",
        "Do not widen the launch assortment too early. Keep the first product stack tight and measurable.",
    ]
    watchouts.extend(common)
    if origin_city and target_city:
        watchouts.insert(0, f"Do not copy the {origin_city} operating model into {target_city} blindly. Catchment behavior, rent, and repeat demand need local validation.")

    business_specific = {
        "Automotive": [
            "Premium automotive launches fail when the first showroom is chosen for vanity instead of catchment quality and test-drive behavior.",
            "Keep pricing integrity high and avoid launch-stage discounting that can weaken premium positioning.",
        ],
        "Clothing": [
            "Do not open too many SKUs in the first season. Traffic products and margin products need to be separated early.",
            "Avoid entering lower-footfall malls just because rent looks cheaper on paper.",
        ],
        "Cafe": [
            "Do not overload the menu. A clean hero beverage stack usually performs better than a broad first menu.",
            "Coffee-led formats should protect dwell quality, not just chase footfall.",
        ],
        "Restaurant": [
            "Kitchen throughput and delivery economics matter as much as frontage visibility.",
            "Late-night or heavy-non-veg clusters need compliance, neighborhood behavior, and timing checks before launch.",
        ],
        "Street Food": [
            "Small-format food brands should validate hygiene, repeatability, and queue movement before opening multiple counters.",
            "Street-led success often depends on daypart rhythm and impulse conversion, not only total footfall.",
        ],
    }
    watchouts.extend(business_specific.get(business_type, [
        f"Keep the first launch tightly controlled inside {city_text} and avoid expanding before the operating model is stable."
    ]))

    if locality_label == "REVANTA inferred localities":
        watchouts.append("The shortlisted areas are model-inferred. They are strong directional signals, but the first round of field validation is mandatory.")
    if products:
        watchouts.append(f"Protect the hero launch set around {', '.join(products[:2])} and avoid diluting the first India message.")

    output: list[str] = []
    for item in watchouts:
        if item not in output:
            output.append(item)
    return output[:4]


def next_moves(
    business_type: str,
    focus_modules: list[str],
    focus_city: str | None,
    micro_markets: list[MicroMarketOut],
    query: str = "",
) -> list[str]:
    city_text = focus_city or "the lead city"
    area_text = micro_markets[0].area_name if micro_markets else "the first shortlisted micro-market"
    origin_city, target_city = _route_origin_target(query)
    steps = [
        f"Validate the launch economics in {city_text} first, starting with {area_text}.",
        "Freeze the hero product stack, price ladder, and store format before vendor onboarding starts.",
        "Run broker, designer, and fit-out discovery only after the top micro-market shortlist is approved.",
    ]
    if origin_city and target_city:
        steps.insert(0, f"Translate the operating playbook from {origin_city} into {target_city} only after validating local traffic, ticket size, and timing behavior.")

    if "ambassador" in focus_modules:
        steps.append("Shortlist one premium-fit face and one broad-reach face, then evaluate budget overlap before finalizing brand talent.")
    elif "pricing" in focus_modules:
        steps.append("Benchmark the first city ladder against local category alternatives before applying a national price view.")
    elif "stores" in focus_modules:
        steps.append("Visit the first two micro-markets physically and compare frontage, rent, and adjacent traffic before lease discussions.")
    elif business_type in {"Restaurant", "Cafe", "Street Food"}:
        steps.append("Validate the daypart mix, peak-hour throughput, and delivery viability before opening a second outlet.")

    output: list[str] = []
    for item in steps:
        if item not in output:
            output.append(item)
    return output[:4]


def direct_answer(
    query: str,
    brand: BrandProfileOut | None,
    business_type: str,
    focus_modules: list[str],
    cities: list[CityReferenceOut],
    focus_city: str | None,
    micro_markets: list[MicroMarketOut],
    products: list[str],
    ambassadors: list[str],
) -> str:
    intent = infer_primary_intent(query, focus_modules)
    company_name = brand.brand if brand else "this business"
    lead_city = focus_city or (micro_markets[0].city if micro_markets else (cities[0].city if cities else "India"))
    lead_area = micro_markets[0].area_name if micro_markets else "the lead micro-market"
    lead_format = cities[0].format_bias[0] if cities and cities[0].format_bias else "high-street"
    top_products = ", ".join(products[:3]) if products else "a tight launch assortment"
    top_ambassador = ambassadors[0].split(" - ")[0] if ambassadors else "one premium-fit ambassador"
    origin_city, target_city = _route_origin_target(query)
    route_text = ""
    if origin_city and target_city:
        route_text = f" For the move from {origin_city} to {target_city}, "
    elif target_city:
        route_text = f" For the target market {target_city}, "

    if intent == "company":
        if brand:
            return f"{company_name} is best treated as a {business_type.lower()} brand for India.{route_text or ' '}The strongest first move is {lead_city}, beginning around {lead_area}, while keeping the opening format {lead_format}."
        return f"The company is not fully verified yet, but the strongest India move still points to a {business_type.lower()} launch in {lead_city}, starting around {lead_area}.{route_text}".strip()
    if intent == "products":
        return f"For {company_name},{route_text or ' '}the smartest India-first product push is {top_products}. Test those first in {lead_city} before widening the assortment."
    if intent == "stores":
        return f"For {company_name},{route_text or ' '}the smartest entry is {lead_city} first, specifically around {lead_area}, using a {lead_format} opening format."
    if intent == "pricing":
        return f"For {company_name},{route_text or ' '}price the first India ladder around the lead city {lead_city}, keep {products[0] if products else 'the hero offer'} as the hero tier, and avoid a flat national pricing assumption."
    if intent == "ambassador":
        return f"For {company_name},{route_text or ' '}the strongest ambassador direction right now is {top_ambassador}. Pair that face with a city-first launch in {lead_city} instead of running a broad national campaign immediately."
    return f"The smartest India move for {company_name}{route_text or ' '}is to start in {lead_city}, focus on {top_products}, and validate demand around {lead_area} before scaling wider."


def _aggregate_city_rows(business_type: str) -> list[dict[str, object]]:
    fit_dataset_type = FIT_DATASET_BY_BUSINESS_TYPE.get(business_type, business_type)
    filtered = [row for row in load_business_fit_rows() if str(row["business_type"]).lower() == fit_dataset_type.lower()]
    if not filtered:
        filtered = [row for row in load_business_fit_rows() if str(row["business_type"]).lower() == DEFAULT_BUSINESS_TYPE.lower()]

    preferred_cities = set(CITY_PRIORITY_RULES.get(business_type, {}).get("cities", {}).keys())
    if preferred_cities:
        priority_filtered = [row for row in filtered if str(row["city"]) in preferred_cities]
        if priority_filtered:
            filtered = priority_filtered

    buckets: dict[tuple[str, str], dict[str, object]] = {}
    for row in filtered:
        key = (str(row["state"]), str(row["city"]))
        if key not in buckets:
            buckets[key] = {
                "state": row["state"],
                "city": row["city"],
                "area_types": [],
                "tech_hub_count": 0,
                "count": 0,
                "metrics": defaultdict(list),
            }
        bucket = buckets[key]
        bucket["area_types"].append(str(row["area_type"]))
        bucket["tech_hub_count"] = int(bucket["tech_hub_count"]) + (1 if row["tech_hub"] else 0)
        bucket["count"] = int(bucket["count"]) + 1
        for metric, value in row.items():
            if metric in {"state", "city", "business_type", "area_type", "tech_hub"}:
                continue
            bucket["metrics"][metric].append(float(value))

    aggregated: list[dict[str, object]] = []
    for bucket in buckets.values():
        area_type = Counter(bucket["area_types"]).most_common(1)[0][0]
        metrics = {metric: mean(values) for metric, values in bucket["metrics"].items()}
        aggregated.append(
            {
                "state": bucket["state"],
                "city": bucket["city"],
                "area_type": area_type,
                "tech_hub": int(bucket["tech_hub_count"]) / max(int(bucket["count"]), 1) >= 0.5,
                **metrics,
            }
        )
    return aggregated


def _aggregate_specific_city_row(city_name: str, business_type: str) -> dict[str, object] | None:
    fit_dataset_type = FIT_DATASET_BY_BUSINESS_TYPE.get(business_type, business_type)
    filtered = [
        row
        for row in load_business_fit_rows()
        if str(row["business_type"]).lower() == fit_dataset_type.lower() and str(row["city"]).lower() == city_name.lower()
    ]
    if not filtered:
        filtered = [
            row
            for row in load_business_fit_rows()
            if str(row["business_type"]).lower() == DEFAULT_BUSINESS_TYPE.lower() and str(row["city"]).lower() == city_name.lower()
        ]
    if not filtered:
        return None

    area_types = [str(row["area_type"]) for row in filtered]
    metrics: dict[str, list[float]] = defaultdict(list)
    tech_hub_count = 0
    state = str(filtered[0]["state"])
    city = str(filtered[0]["city"])
    for row in filtered:
        tech_hub_count += 1 if row["tech_hub"] else 0
        for metric, value in row.items():
            if metric in {"state", "city", "business_type", "area_type", "tech_hub"}:
                continue
            metrics[metric].append(float(value))

    return {
        "state": state,
        "city": city,
        "area_type": Counter(area_types).most_common(1)[0][0],
        "tech_hub": tech_hub_count / max(len(filtered), 1) >= 0.5,
        **{metric: mean(values) for metric, values in metrics.items()},
    }


def _scaled(value: float, values: list[float], reverse: bool = False) -> float:
    lower = min(values)
    upper = max(values)
    if upper == lower:
        score = 50.0
    else:
        score = ((value - lower) / (upper - lower)) * 100
    if reverse:
        score = 100 - score
    return max(0.0, min(100.0, score))


def _launch_role(area_type: str, fit_score: int) -> str:
    normalized = area_type.lower()
    if normalized == "metro" and fit_score >= 75:
        return "Flagship launch"
    if normalized in {"urban", "tier-2"} and fit_score >= 68:
        return "Scale cluster"
    if normalized in {"semi-urban", "tier-3"} and fit_score >= 60:
        return "Emerging cluster"
    if fit_score >= 60:
        return "Pilot city"
    return "Watchlist market"


def _extract_numeric_context(query: str, label: str) -> float:
    pattern = rf"{label}\s*:\s*([0-9,]+(?:\.[0-9]+)?)"
    match = re.search(pattern, query, flags=re.IGNORECASE)
    if not match:
        return 0.0
    return _number(match.group(1))


def _context_city_bonus(row: dict[str, object], business_type: str, query: str) -> float:
    if not query.strip():
        return 0.0

    haystack = _normalize(query)
    city = str(row.get("city", ""))
    city_key = _normalize(city)
    bonus = 0.0
    origin_city, target_city = _route_origin_target(query)

    if city_key and city_key in haystack and not target_city:
        bonus += 40
    if target_city and city.lower() == target_city.lower():
        bonus += 160
    elif target_city:
        bonus -= 45
    if origin_city and city.lower() == origin_city.lower() and target_city:
        bonus -= 35

    region_map = {
        "south india": {"Bengaluru", "Hyderabad", "Chennai"},
        "west india": {"Mumbai", "Pune", "Ahmedabad"},
        "north india": {"New Delhi", "Gurugram"},
        "east india": {"Kolkata"},
    }
    for marker, cities in region_map.items():
        if marker in haystack and city in cities:
            bonus += 18

    preferred_format = ""
    format_match = re.search(r"preferred format:\s*([a-z0-9 \-+/]+)", query, flags=re.IGNORECASE)
    if format_match:
        preferred_format = _normalize(format_match.group(1))

    if "mall" in preferred_format:
        bonus += float(row.get("Mall_Density", 0.0)) * 0.08
    if "high street" in preferred_format or "high-street" in preferred_format:
        bonus += float(row.get("Retail_Demand_Score", 0.0)) * 0.05
        bonus += float(row.get("Events_Crowd_Index", 0.0)) * 0.04
    if any(keyword in preferred_format for keyword in ["kiosk", "compact", "transit"]):
        bonus += float(row.get("Population_Density", 0.0)) * 0.04
        bonus += float(row.get("Events_Crowd_Index", 0.0)) * 0.05
    if any(keyword in preferred_format for keyword in ["experience", "showroom", "flagship"]):
        bonus += float(row.get("Median_Income", 0.0)) * 0.05
        bonus += float(row.get("Brand_Adoption_Score", 0.0)) * 0.05

    monthly_budget = _extract_numeric_context(query, "monthly budget")
    rental_budget = _extract_numeric_context(query, "rental budget")
    plot_area = _extract_numeric_context(query, "plot area sqft")

    if monthly_budget >= 500000 or rental_budget >= 300000:
        if city in {"Mumbai", "New Delhi", "Bengaluru"}:
            bonus += 12
    elif 0 < monthly_budget <= 150000 or 0 < rental_budget <= 120000:
        if city in {"Pune", "Hyderabad", "Chennai", "Ahmedabad"}:
            bonus += 12
        if city in {"Mumbai", "New Delhi"}:
            bonus -= 8

    if ("owned plot: yes" in haystack or plot_area >= 2000) and city in {"Pune", "Hyderabad", "Chennai", "Ahmedabad"}:
        bonus += 10

    if any(term in haystack for term in ["premium", "luxury", "flagship", "aspirational"]):
        if city in {"Mumbai", "New Delhi", "Bengaluru"}:
            bonus += 10
    if any(term in haystack for term in ["value", "mass", "affordable", "everyday", "repeat purchase"]):
        if city in {"Pune", "Hyderabad", "Chennai", "Ahmedabad"}:
            bonus += 8

    if business_type == "Street Food" and city in {"Mumbai", "Pune", "New Delhi"}:
        bonus += 6
    if business_type == "Bar" and city in {"Mumbai", "Pune", "Bengaluru"}:
        bonus += 8

    area_type = str(row.get("area_type", "")).lower()
    if any(term in haystack for term in ["tier 2", "tier-2"]) and area_type == "tier-2":
        bonus += 18
    if any(term in haystack for term in ["tier 3", "tier-3"]) and area_type in {"tier-3", "semi-urban"}:
        bonus += 22
        if city in {"Mumbai", "New Delhi", "Bengaluru"}:
            bonus -= 18
    if any(term in haystack for term in ["village", "rural", "taluka", "mandi", "district town"]) and area_type in {"tier-3", "semi-urban"}:
        bonus += 26
        if city in {"Mumbai", "New Delhi", "Bengaluru", "Pune"}:
            bonus -= 20

    street_match_bonus = 0.0
    for signal in load_street_smart_rows():
        if str(signal["city"]) != city:
            continue
        if not _matches_business_family(str(signal["business_type"]), business_type):
            continue
        match_score = _query_tag_matches(haystack, list(signal["query_tags"]))
        if match_score <= 0:
            continue
        street_match_bonus = max(street_match_bonus, min(float(signal["priority"]) / 6, 18.0) + match_score * 5)

    bonus += street_match_bonus

    return bonus


def _top_city_signals(row: dict[str, object], business_type: str) -> str:
    signal_sets = {
        "Automotive": ["Median_Income", "GDP_Per_Capita", "Brand_Adoption_Score", "Fuel_Consumption_Index"],
        "Clothing": ["Retail_Demand_Score", "Brand_Adoption_Score", "Mall_Density", "Youth_Population_Index"],
        "Restaurant": ["Retail_Demand_Score", "Delivery_App_Usage_Index", "Events_Crowd_Index", "Youth_Population_Index"],
        "Cafe": ["Median_Income", "Wifi_Penetration_Index", "Network_Usage_Index", "Youth_Population_Index"],
        "Electronics": ["Median_Income", "GDP_Per_Capita", "Network_Usage_Index", "Brand_Adoption_Score"],
        "Retail": ["Retail_Demand_Score", "Brand_Adoption_Score", "Mall_Density", "Festival_Spending_Index"],
        "Salon": ["Median_Income", "Brand_Adoption_Score", "Nightlife_Index", "Youth_Population_Index"],
        "Bakery": ["Retail_Demand_Score", "Delivery_App_Usage_Index", "Festival_Spending_Index", "Tourism_Index"],
        "Bar": ["Nightlife_Index", "Events_Crowd_Index", "Tourism_Index", "Median_Income"],
        "Gym": ["Median_Income", "Youth_Population_Index", "Literacy_Rate", "Brand_Adoption_Score"],
        "Street Food": ["Events_Crowd_Index", "Tourism_Index", "Population_Density", "Festival_Spending_Index"],
    }
    labels = {
        "Fuel_Consumption_Index": "vehicle usage",
        "Retail_Demand_Score": "retail demand",
        "Brand_Adoption_Score": "brand adoption",
        "Mall_Density": "mall density",
        "Youth_Population_Index": "young audience",
        "Delivery_App_Usage_Index": "delivery usage",
        "Events_Crowd_Index": "event footfall",
        "Median_Income": "income capacity",
        "Wifi_Penetration_Index": "wifi penetration",
        "Network_Usage_Index": "digital usage",
        "GDP_Per_Capita": "spending capacity",
        "Festival_Spending_Index": "festival spending",
        "Nightlife_Index": "nightlife",
        "Tourism_Index": "tourism",
        "Literacy_Rate": "literacy",
        "Population_Density": "density",
    }
    selected = signal_sets.get(business_type, signal_sets[DEFAULT_BUSINESS_TYPE])
    ranked = sorted(selected, key=lambda item: float(row.get(item, 0.0)), reverse=True)[:3]
    return ", ".join(labels[item] for item in ranked)


def _city_priority_bonus(row: dict[str, object], business_type: str) -> float:
    rules = CITY_PRIORITY_RULES.get(business_type)
    if not rules:
        return 0.0

    city = str(row.get("city", ""))
    area_type = str(row.get("area_type", "")).lower()
    score = float(rules.get("cities", {}).get(city, 0))
    score += float(rules.get("area_types", {}).get(area_type, 0))
    if row.get("tech_hub"):
        score += float(rules.get("tech_hub_bonus", 0))
    return score


def _band_label(value: float, values: list[float], labels: tuple[str, str, str], reverse: bool = False) -> str:
    score = _scaled(value, values, reverse=reverse)
    if score >= 67:
        return labels[2]
    if score >= 34:
        return labels[1]
    return labels[0]


def recommend_cities(business_type: str, query: str = "", limit: int = 5) -> list[CityReferenceOut]:
    rows = _aggregate_city_rows(business_type)
    if not rows:
        return []

    haystack = _normalize(query)
    origin_city, target_city = _route_origin_target(query)
    known_fit_cities = sorted({str(row["city"]) for row in load_business_fit_rows()}, key=len, reverse=True)
    for city_name in known_fit_cities:
        if _normalize(city_name) in haystack and all(str(row["city"]).lower() != city_name.lower() for row in rows):
            specific = _aggregate_specific_city_row(city_name, business_type)
            if specific is not None:
                rows.append(specific)
            break

    weights = WEIGHTS.get(business_type, WEIGHTS[DEFAULT_BUSINESS_TYPE])
    metric_ranges = {metric: [float(row.get(metric, 0.0)) for row in rows] for metric in weights}
    rent_values = [float(row.get("Avg_Sqft_Rent_Price", 0.0)) for row in rows]
    income_values = [float(row.get("Median_Income", 0.0)) for row in rows]
    demand_values = [float(row.get("Retail_Demand_Score", 0.0)) for row in rows]
    scored_rows: list[dict[str, object]] = []
    for row in rows:
        score = 0.0
        for metric, weight in weights.items():
            score += _scaled(float(row.get(metric, 0.0)), metric_ranges[metric], reverse=metric == "Avg_Sqft_Rent_Price") * weight
        score += _city_priority_bonus(row, business_type)
        score += _context_city_bonus(row, business_type, query)
        if row.get("tech_hub") and business_type in {"Electronics", "Cafe", "Automotive"}:
            score += 3
        if str(row.get("area_type", "")).lower() == "metro" and business_type in {"Automotive", "Clothing", "Electronics", "Retail"}:
            score += 4
        if str(row.get("area_type", "")).lower() in {"semi-urban", "tier-3"} and business_type in {"Automotive", "Clothing", "Cafe", "Electronics", "Retail"}:
            score -= 12
        if str(row.get("area_type", "")).lower() in {"tier-2", "urban"} and business_type in {"Restaurant", "Bakery", "Salon"}:
            score += 3
        fit_score = int(round(min(score, 99)))
        scored_rows.append(
            {
                **row,
                "fit_score": fit_score,
                "rent_band": _band_label(float(row.get("Avg_Sqft_Rent_Price", 0.0)), rent_values, ("lighter", "balanced", "premium"), reverse=True),
                "income_band": _band_label(float(row.get("Median_Income", 0.0)), income_values, ("emerging", "healthy", "strong")),
                "demand_band": _band_label(float(row.get("Retail_Demand_Score", 0.0)), demand_values, ("niche", "solid", "high")),
            }
        )

    scored_rows.sort(key=lambda item: int(item["fit_score"]), reverse=True)
    if target_city:
        scored_rows.sort(
            key=lambda item: (
                0 if str(item["city"]).lower() == target_city.lower() else 1,
                -int(item["fit_score"]),
            )
        )
    if origin_city and target_city:
        scored_rows = [item for item in scored_rows if str(item["city"]).lower() != origin_city.lower() or str(item["city"]).lower() == target_city.lower()]

    output: list[CityReferenceOut] = []
    for row in scored_rows[:limit]:
        output.append(
            CityReferenceOut(
                city=str(row["city"]),
                state=str(row["state"]),
                launch_role=_launch_role(str(row["area_type"]), int(row["fit_score"])),
                format_bias=FORMAT_BIAS.get(business_type, FORMAT_BIAS[DEFAULT_BUSINESS_TYPE]),
                consumer_signal=_top_city_signals(row, business_type),
                advisory_note=(
                    f"{str(row['area_type'])} market with {row['income_band']} income depth, "
                    f"{row['demand_band']} consumer pull, and {row['rent_band']} occupancy pressure for {business_type.lower()} rollout."
                ),
                fit_score=int(row["fit_score"]),
            )
        )
    return output


def _extract_focus_city(query: str, cities: list[CityReferenceOut]) -> str | None:
    haystack = _normalize(query)
    for row in load_street_smart_rows():
        if _query_tag_matches(haystack, list(row["query_tags"])) >= 2:
            return str(row["city"])
        for candidate in _area_candidates(str(row["area_name"])):
            if candidate in haystack:
                return str(row["city"])
    for row in load_micro_market_rows():
        for candidate in _area_candidates(str(row["area_name"])):
            if candidate in haystack:
                return str(row["city"])
    known_cities = (
        {row["city"] for row in load_micro_market_rows()}
        | {row["city"] for row in load_street_smart_rows()}
        | {row["city"] for row in load_business_fit_rows()}
    )
    for city in sorted(known_cities, key=len, reverse=True):
        if _normalize(str(city)) in haystack:
            return str(city)
    if cities:
        return cities[0].city
    return None


def _extract_area_hint(query: str, micro_markets: list[dict[str, object]]) -> str:
    haystack = _normalize(query)
    for row in sorted(micro_markets, key=lambda item: len(str(item["area_name"])), reverse=True):
        for candidate in _area_candidates(str(row["area_name"])):
            if candidate in haystack:
                return str(row["area_name"])
    return ""


def recommend_micro_markets(query: str, business_type: str, cities: list[CityReferenceOut], limit: int = 4) -> tuple[str | None, list[MicroMarketOut]]:
    focus_city = _extract_focus_city(query, cities)
    if not focus_city:
        return None, []

    haystack = _normalize(query)
    rural_query = any(term in haystack for term in ["village", "rural", "district town", "tehsil", "taluka", "sub-district", "mandi", "tier 3", "tier-3"])

    rows = [
        row
        for row in load_micro_market_rows()
        if str(row["city"]).lower() == focus_city.lower() and str(row["business_type"]).lower() == business_type.lower()
    ]
    if not rows:
        rows = [
            row
            for row in load_micro_market_rows()
            if str(row["city"]).lower() == focus_city.lower() and str(row["business_type"]).lower() == FIT_DATASET_BY_BUSINESS_TYPE.get(business_type, DEFAULT_BUSINESS_TYPE).lower()
        ]
    if not rows:
        rows = [row for row in load_micro_market_rows() if str(row["city"]).lower() == focus_city.lower() and str(row["business_type"]).lower() == DEFAULT_BUSINESS_TYPE.lower()]

    street_rows = [
        row
        for row in load_street_smart_rows()
        if str(row["city"]).lower() == focus_city.lower() and _matches_business_family(str(row["business_type"]), business_type)
    ]
    street_row_matched = any(_query_tag_matches(haystack, list(row["query_tags"])) > 0 for row in street_rows)
    if rural_query and not street_row_matched:
        rows = []
        street_rows = []

    if street_rows:
        merged: dict[str, dict[str, object]] = {
            _normalize(str(row["area_name"])): dict(row)
            for row in rows
        }
        for row in street_rows:
            key = _normalize(str(row["area_name"]))
            current = merged.get(key)
            if current is None or int(row["priority"]) > int(current.get("priority", 0)):
                merged[key] = dict(row)
        rows = list(merged.values())

    if not rows:
        rows = _fallback_micro_markets(focus_city, business_type, query, cities, limit=limit)
    if not rows:
        return focus_city, []

    area_hint = _extract_area_hint(query, rows)
    nightlife_query = "nightlife" in haystack or business_type == "Bar"
    food_query = any(term in haystack for term in ["food", "non veg", "veg", "biryani", "kebab", "vada pav", "street", "snack"])

    scored_rows: list[tuple[float, dict[str, object]]] = []
    for row in rows:
        score = float(row["priority"])
        normalized_area = _normalize(str(row["area_name"]))
        normalized_daypart = _normalize(str(row["daypart"]))
        fit_reason = _normalize(str(row["fit_reason"]))

        if area_hint and normalized_area == _normalize(area_hint):
            score += 40
        elif normalized_area and normalized_area in haystack:
            score += 20

        if nightlife_query and ("late night" in normalized_daypart or "night" in normalized_daypart):
            score += 12
        if food_query and any(term in fit_reason for term in ["food", "snack", "dining", "non veg", "nightlife"]):
            score += 8
        query_tags = row.get("query_tags")
        if isinstance(query_tags, list) and query_tags:
            tag_hits = _query_tag_matches(haystack, [str(item) for item in query_tags])
            if tag_hits:
                score += 14 + tag_hits * 6
        scored_rows.append((score, row))

    scored_rows.sort(key=lambda item: item[0], reverse=True)
    output = [
        MicroMarketOut(
            city=str(row["city"]),
            state=str(row["state"]),
            area_name=str(row["area_name"]),
            launch_role=str(row["launch_role"]),
            ideal_format=str(row["ideal_format"]),
            daypart=str(row["daypart"]),
            fit_reason=str(row["fit_reason"]),
            ideal_for=str(row["ideal_for"]),
            locality_mode=str(row.get("locality_mode", "verified")),
            locality_note=str(row.get("locality_note", "This area comes from REVANTA's curated locality layer.")),
        )
        for _, row in scored_rows[:limit]
    ]
    return focus_city, output


def _maps_query_url(query: str) -> str:
    return f"https://www.google.com/maps/search/?api=1&query={quote(query)}"


def _web_query_url(query: str) -> str:
    return f"https://www.google.com/search?q={quote(query)}"


def build_partner_stack(business_type: str, micro_markets: list[MicroMarketOut]) -> list[PartnerLeadOut]:
    if not micro_markets:
        return []

    top_area = micro_markets[0]
    city_label = f"{top_area.city}, {top_area.state}"
    area_label = f"{top_area.area_name}, {city_label}"

    base_categories: list[tuple[str, str, str]] = [
        ("Commercial real estate broker", f"commercial property broker {area_label}", "Shortlist local brokers for frontage, rent negotiation, and catchment validation."),
        ("Brand identity studio", f"branding agency {area_label}", "Use a nearby branding studio for launch identity, menu boards, packaging, or retail collateral."),
        ("Interior designer", f"retail interior designer {area_label}", "Interior and fit-out support should match the micro-market spend profile and store format."),
        ("Signage and fabrication", f"signage fabricator {area_label}", "Exterior signage and fabrication quality is critical for first-location recall."),
    ]

    business_specific: dict[str, list[tuple[str, str, str]]] = {
        "Automotive": [
            ("Showroom architect", f"showroom architect {city_label}", "Automotive launches need facade, display, and experience-zone planning."),
            ("Charging infra consultant", f"ev charging infrastructure consultant {city_label}", "Useful when EV or hybrid positioning is part of the offer."),
            ("Premium furniture supplier", f"showroom furniture supplier {city_label}", "Customer lounge and premium fit-out quality shape the first impression."),
        ],
        "Clothing": [
            ("Visual merchandising vendor", f"visual merchandising display vendor {city_label}", "Display systems and fixtures affect conversion in fashion-led catchments."),
            ("Retail fixtures supplier", f"retail fixture supplier {city_label}", "Shelving, racks, and modular display units should match the launch format."),
            ("Fashion production photographer", f"fashion photographer {area_label}", "Localized campaign assets improve launch relevance."),
        ],
        "Retail": [
            ("Retail fixtures supplier", f"retail fixture supplier {city_label}", "Fixture planning should fit the category mix and store width."),
            ("POS and billing vendor", f"pos billing software provider {city_label}", "Billing, inventory, and checkout systems need to be in place before launch."),
            ("Furniture supplier", f"retail furniture supplier {city_label}", "Furniture and shelving define category presentation and capacity."),
        ],
        "Electronics": [
            ("Experience display fabricator", f"experience zone fabricator {city_label}", "Consumer electronics need demo counters and secure display systems."),
            ("POS and networking vendor", f"pos network installer {city_label}", "High-value electronics stores need stable billing and security infrastructure."),
            ("Furniture supplier", f"electronics store fixture supplier {city_label}", "Demo furniture and locked display systems need category-specific sourcing."),
        ],
        "Cafe": [
            ("Cafe broker", f"cafe property consultant {area_label}", "Use local F&B brokers who understand frontage, seating depth, and coffee catchments."),
            ("Coffee equipment supplier", f"coffee machine supplier {city_label}", "Brewing equipment and service support need to be local and fast."),
            ("Furniture supplier", f"cafe furniture supplier {city_label}", "Furniture mix should match dine-in time and social dwell behavior."),
            ("Packaging supplier", f"custom food packaging supplier {city_label}", "Local packaging support is needed for takeaway and delivery."),
        ],
        "Restaurant": [
            ("F&B property consultant", f"restaurant property consultant {area_label}", "Restaurant brokers understand kitchen exhaust viability and frontage economics."),
            ("Kitchen equipment supplier", f"commercial kitchen equipment supplier {city_label}", "Kitchen equipment lead times affect launch dates."),
            ("Interior designer", f"restaurant interior designer {area_label}", "Dining layout and kitchen planning need local execution support."),
            ("Licensing consultant", f"fssai liquor trade licence consultant {city_label}", "Compliance support reduces launch friction."),
        ],
        "Street Food": [
            ("Compact kiosk fabricator", f"kiosk fabricator {city_label}", "Street-led formats need compact counters, hygiene-led surfaces, and fast setup."),
            ("Food packaging supplier", f"food packaging supplier {city_label}", "Affordable packaging and serving systems matter in fast-turn formats."),
            ("Licensing consultant", f"fssai food licence consultant {city_label}", "Small-format food businesses still need local compliance help."),
            ("Signage and menu board vendor", f"menu board signage vendor {city_label}", "Visibility is critical in dense snack and late-night clusters."),
        ],
        "Bar": [
            ("Nightlife property consultant", f"bar lounge property consultant {area_label}", "A nightlife broker helps assess late-hour demand, parking, and licensing constraints."),
            ("Bar interior designer", f"bar lounge interior designer {area_label}", "Lighting, acoustics, and zoning shape the guest experience."),
            ("Kitchen and bar equipment", f"bar equipment supplier {city_label}", "Back-bar equipment and service systems need local after-sales support."),
            ("Licensing consultant", f"bar licence consultant {city_label}", "Liquor and operating compliance should be validated early."),
        ],
        "Salon": [
            ("Salon interior designer", f"salon interior designer {area_label}", "Fit-out quality strongly affects premium perception in salons."),
            ("Salon equipment supplier", f"salon equipment supplier {city_label}", "Chair, mirror, and wash-station quality influence launch readiness."),
            ("Beauty branding studio", f"beauty branding agency {city_label}", "Packaging and in-store branding should be localized for the target catchment."),
        ],
        "Gym": [
            ("Gym property consultant", f"gym commercial property consultant {area_label}", "Ceiling height, parking, and locker space matter for gym viability."),
            ("Gym equipment supplier", f"gym equipment supplier {city_label}", "Equipment sourcing and maintenance need local support."),
            ("Fitness branding studio", f"fitness branding agency {city_label}", "Membership-led brands benefit from strong pre-launch creative."),
        ],
        "Bakery": [
            ("Bakery equipment supplier", f"bakery equipment supplier {city_label}", "Ovens, prep stations, and display counters drive launch cost and speed."),
            ("Food packaging supplier", f"bakery packaging supplier {city_label}", "Packaging matters for both walk-in and delivery economics."),
            ("Bakery interior designer", f"bakery cafe interior designer {city_label}", "Display layout and freshness cues affect conversion."),
        ],
    }

    selected = [*business_specific.get(business_type, business_specific.get("Retail", [])), *base_categories]
    output: list[PartnerLeadOut] = []
    for category, primary_query, rationale in selected[:7]:
        secondary_query = f"{category.lower()} near {area_label}"
        output.append(
            PartnerLeadOut(
                category=category,
                search_area=area_label,
                rationale=rationale,
                primary_query=primary_query,
                primary_url=_maps_query_url(primary_query),
                secondary_query=secondary_query,
                secondary_url=_web_query_url(secondary_query),
            )
        )
    return output


def filter_partner_stack_for_tool(tool_slug: str, partner_stack: list[PartnerLeadOut]) -> list[PartnerLeadOut]:
    if not partner_stack:
        return []

    keyword_map = {
        "store-locator": ["broker", "branding", "interior", "signage", "fixture", "fabrication"],
        "plot-viewer": ["broker", "architect", "interior", "furniture", "property", "fit-out"],
        "partner-network": ["broker", "designer", "branding", "interior", "supplier", "fabricator", "consultant", "licence", "license"],
        "location-planner": ["broker", "interior", "signage", "fixture"],
        "rollout-simulator": ["broker", "designer", "supplier", "consultant"],
        "localization-check": ["branding", "packaging", "designer", "signage"],
    }
    keywords = keyword_map.get(tool_slug, [])
    if not keywords:
        return partner_stack[:6]

    prioritized: list[PartnerLeadOut] = []
    remaining: list[PartnerLeadOut] = []
    for item in partner_stack:
        haystack = _normalize(f"{item.category} {item.rationale} {item.primary_query}")
        if any(keyword in haystack for keyword in keywords):
            prioritized.append(item)
        else:
            remaining.append(item)

    ordered = prioritized + remaining
    deduped: list[PartnerLeadOut] = []
    seen: set[str] = set()
    for item in ordered:
        key = f"{item.category}|{item.search_area}"
        if key in seen:
            continue
        seen.add(key)
        deduped.append(item)
    return deduped[:6]


def _company_bullets(brand: BrandProfileOut, business_type: str) -> list[str]:
    bullets: list[str] = []
    if brand.founded_year or brand.founders or brand.headquarters:
        founder_text = ", ".join(brand.founders[:4]) if brand.founders else "public founder data not clearly structured"
        bullets.append(f"Founded {brand.founded_year or 'N/A'}; founders: {founder_text}; headquarters: {brand.headquarters}.")
    if brand.what_it_makes:
        bullets.append(f"What the company does: {brand.what_it_makes}.")
    if brand.top_products:
        bullets.append(f"Actual products or service lines found in public references: {', '.join(brand.top_products[:6])}.")
    if brand.revenue_streams:
        bullets.append(f"Commercial lines captured in the curated dataset: {', '.join(brand.revenue_streams[:5])}.")
    fit_model = FIT_DATASET_BY_BUSINESS_TYPE.get(business_type, business_type)
    if fit_model == business_type:
        bullets.append(f"India fit model used for city scoring: {business_type}.")
    else:
        bullets.append(f"India fit model used for city scoring: {business_type}, benchmarked against {fit_model.lower()} market signals.")

    playbook = {
        "Automotive": "Lead with premium metro showrooms and experience-led formats before widening into secondary city sales clusters.",
        "Clothing": "Lead with premium malls and high-street catchments, then widen into younger, high-adoption city clusters.",
        "Restaurant": "Prioritize dense catchments with strong delivery behavior before scaling dine-in footprint.",
        "Cafe": "Focus on premium repeat-visit catchments with strong digital and wifi behavior.",
        "Electronics": "Start in high-income, high-adoption metros where experience-led retail performs better.",
        "Retail": "Balance mall visibility with scalable high-street stores and seasonal demand spikes.",
        "Salon": "Target premium neighborhood clusters with repeat frequency and service-led retention.",
        "Bakery": "Use dense daily-consumption markets with event and delivery pull for faster repeat sales.",
        "Bar": "Choose nightlife-led districts where spend depth and occasion demand are stronger.",
        "Gym": "Open where income, youth density, and wellness adoption can support recurring memberships.",
        "Street Food": "Use high-footfall transit and event zones with low-capex rollout formats.",
    }
    bullets.append(playbook.get(business_type, playbook[DEFAULT_BUSINESS_TYPE]))
    return bullets


def _dedupe_urls(urls: list[str]) -> list[str]:
    output: list[str] = []
    for url in urls:
        if url and url not in output:
            output.append(url)
    return output


def build_company_query_response(query: str) -> CompanyQueryResponse:
    brand = match_brand(query) or lookup_public_company(query)
    macro = list(load_macro_metrics())[:3]
    business_type = infer_business_type(query, brand)
    focus_modules = infer_focus_modules(query)
    cities = recommend_cities(business_type, query=query)
    focus_city, micro_markets = recommend_micro_markets(query, business_type, cities)
    locality_label, locality_note = locality_transparency(micro_markets)
    launch_products = recommended_launch_products(brand, business_type, query)
    store_strategy = store_strategy_lines(brand, business_type, cities)
    pricing_strategy = pricing_strategy_lines(brand, business_type, launch_products)
    ambassador_options = ambassador_suggestions(brand, business_type)
    partner_stack = build_partner_stack(business_type, micro_markets)
    confidence = confidence_label(brand, cities, micro_markets)
    direct = direct_answer(query, brand, business_type, focus_modules, cities, focus_city, micro_markets, launch_products, ambassador_options)
    watchouts = strategic_watchouts(business_type, focus_city, locality_label, launch_products, query=query)
    moves = next_moves(business_type, focus_modules, focus_city, micro_markets, query=query)
    normalized_query = _normalize(query)
    local_vendor_mode = any(marker in normalized_query for marker in LOCAL_VENDOR_HINTS)

    if not brand:
        return CompanyQueryResponse(
            query=query,
            matched_brand=None,
            matched_business_type=business_type,
            market_macro=macro,
            recommended_cities=cities,
            narrative=(
                f"{'This looks like a local India vendor or category brief' if local_vendor_mode else 'I could not verify a named company from live public references'}, so REVANTA mapped the request to the {business_type} business model and ranked feasible Indian cities and micro-markets from the workspace datasets."
            ),
            confidence_label=confidence,
            direct_answer=direct,
            bullets=[
                "Add the exact company name for a more accurate founder, headquarters, and product answer when the business has public structured references.",
                f"Current query is still actionable because the India fit model matched it to {business_type}.",
                "City and neighborhood ranking are computed from the REVANTA datasets using demand, adoption, format-fit, and area pattern signals."
            ],
            focus_modules=focus_modules,
            launch_products=launch_products,
            store_strategy=store_strategy,
            pricing_strategy=pricing_strategy,
            ambassador_suggestions=ambassador_options,
            strategic_watchouts=watchouts,
            next_moves=moves,
            focus_city=focus_city,
            micro_markets=micro_markets,
            locality_transparency_label=locality_label,
            locality_transparency_note=locality_note,
            partner_stack=partner_stack,
            suggested_follow_ups=UNMATCHED_FOLLOW_UPS,
            source_urls=[item.source_url for item in macro],
        )

    narrative = (
        f"{brand.brand} is mapped as a {brand.industry.lower()} company. REVANTA combined public company references with your India city-fit dataset to find realistic expansion locations."
    )

    source_urls = _dedupe_urls(
        [
            brand.official_profile_url,
            brand.official_metric_url,
            *(item.source_url for item in macro),
        ]
    )

    return CompanyQueryResponse(
        query=query,
        matched_brand=brand,
        matched_business_type=business_type,
        market_macro=macro,
        recommended_cities=cities,
        narrative=narrative,
        confidence_label=confidence,
        direct_answer=direct,
        bullets=_company_bullets(brand, business_type),
        focus_modules=focus_modules,
        launch_products=launch_products,
        store_strategy=store_strategy,
        pricing_strategy=pricing_strategy,
        ambassador_suggestions=ambassador_options,
        strategic_watchouts=watchouts,
        next_moves=moves,
        focus_city=focus_city,
        micro_markets=micro_markets,
        locality_transparency_label=locality_label,
        locality_transparency_note=locality_note,
        partner_stack=partner_stack,
        suggested_follow_ups=[
            f"{brand.brand} pricing strategy for India",
            f"{brand.brand} top India launch cities",
            f"{brand.brand} top micro-markets in {focus_city or 'India'}",
            f"{brand.brand} product localization for India",
            f"{brand.brand} India brand ambassador options",
        ],
        source_urls=source_urls,
    )


def build_intake_company_intelligence(company_name: str) -> dict[str, object]:
    company_name = company_name.strip()
    if not company_name:
        return {
            "category": "",
            "company_intel_summary": "",
            "company_intel_source": "",
            "company_intel_industry": "",
            "company_intel_products": [],
            "company_intel_revenue_streams": [],
            "company_intel_positioning": "",
        }

    intelligence = build_company_query_response(company_name)
    brand = intelligence.matched_brand
    return {
        "category": intelligence.matched_business_type,
        "company_intel_summary": intelligence.narrative,
        "company_intel_source": intelligence.source_urls[0] if intelligence.source_urls else "",
        "company_intel_industry": brand.industry if brand else intelligence.matched_business_type,
        "company_intel_products": brand.top_products[:6] if brand else [],
        "company_intel_revenue_streams": brand.revenue_streams[:6] if brand else [],
        "company_intel_positioning": intelligence.bullets[-1] if intelligence.bullets else "",
    }


def build_tool_response(tool_slug: str, query: str) -> StrategyToolResponse:
    intelligence = build_company_query_response(query)
    title = TOOL_TITLES.get(tool_slug, "Strategy Tool")
    company_name = intelligence.matched_brand.brand if intelligence.matched_brand else "This business brief"
    origin_city, target_city = _route_origin_target(query)
    city_names = ", ".join(city.city for city in intelligence.recommended_cities[:3]) or "no clear city cluster"
    lead_city = intelligence.focus_city or (intelligence.recommended_cities[0].city if intelligence.recommended_cities else "no clear lead city")
    next_cities = ", ".join(city.city for city in intelligence.recommended_cities[1:3]) or "no strong backup city yet"
    product_focus = intelligence.launch_products[:5]
    products = ", ".join(product_focus) if product_focus else "core public-facing offerings"
    micro_market_names = ", ".join(item.area_name for item in intelligence.micro_markets[:3]) or "no clear neighborhood cluster"
    lead_area = intelligence.micro_markets[0].area_name if intelligence.micro_markets else "no exact area yet"
    partner_stack = filter_partner_stack_for_tool(tool_slug, intelligence.partner_stack)
    route_prefix = f"for the move from {origin_city} to {target_city}" if origin_city and target_city else f"for {target_city}" if target_city else "for the current brief"

    if tool_slug == "market-sizing":
        summary = f"{company_name} aligns most strongly with {intelligence.matched_business_type.lower()} demand in {lead_city} {route_prefix}, with the first traction pocket most likely in {lead_area}."
        insights = [
            f"Top India fit model: {intelligence.matched_business_type}.",
            f"Lead city right now: {lead_city}.",
            f"Products or service lines to anchor the sizing view: {products}.",
            f"Most usable micro-markets today: {micro_market_names}.",
        ]
        actions = [
            "Estimate phase-1 demand around the lead city first, not across India.",
            "Run the first demand check around the top 2 micro-markets instead of across the whole city.",
            "Separate flagship demand from support-SKU demand.",
            f"Use first-quarter conversion data before widening into {next_cities}."
        ]
    elif tool_slug == "pricing-ladder":
        summary = f"Use {company_name}'s current positioning and top India cities to build an entry, hero, and premium ladder {route_prefix}."
        insights = [
            f"Lead city for the first pricing test: {lead_city}.",
            f"Keep hero products visible: {products}.",
            f"First neighborhood validation layer: {micro_market_names}.",
            *intelligence.pricing_strategy[:2],
        ]
        actions = [
            "Define entry, hero, and premium bands before launch.",
            "Set discount caps for each pricing tier.",
            f"Benchmark {lead_city} first, then compare against {next_cities} instead of using one national price assumption."
        ]
    elif tool_slug == "location-planner":
        summary = f"The location planner selects {lead_city} as the first India launch city {route_prefix} for {company_name}, with {lead_area} as the first pocket to evaluate."
        insights = [
            f"Lead city sequence today starts with {lead_city}.",
            f"Most actionable micro-markets inside the focus city: {micro_market_names}.",
            f"Recommended format bias: {', '.join(intelligence.recommended_cities[0].format_bias) if intelligence.recommended_cities else 'high-street'}.",
            *intelligence.store_strategy[:1],
        ]
        actions = [
            "Open a flagship only in the highest-fit city.",
            "Within that city, shortlist properties only inside the top 2 micro-markets.",
            "Use lower-capex formats in second-wave cities.",
            f"Validate rent versus throughput in {lead_city} before signing larger sites."
        ]
    elif tool_slug == "store-locator":
        summary = f"{company_name} should start store scouting in {lead_city} {route_prefix}, beginning with {lead_area} and then expanding to the next support pockets."
        insights = [
            f"First-wave city cluster starts with {lead_city}.",
            f"Best local launch pockets: {micro_market_names}.",
            f"Relevant products or services for store-led rollout: {products}.",
            f"Street-smart lead pocket: {lead_area}.",
            *intelligence.store_strategy[:1],
        ]
        actions = [
            *intelligence.store_strategy[:2],
            "Start broker outreach only in the top-ranked neighborhood cluster first.",
            "Compare mall and high-street options before the lease decision."
        ]
    elif tool_slug == "plot-viewer":
        summary = f"Large-format site planning for {company_name} should begin in {lead_city} {route_prefix}, with the first physical inspections around {lead_area}."
        insights = [
            f"Most suitable city for larger-format presence: {lead_city}.",
            f"Neighborhoods to inspect physically first: {micro_market_names}.",
            f"Core offer to justify destination traffic: {products}.",
            f"Priority site pocket right now: {lead_area}.",
            *intelligence.store_strategy[:1],
        ]
        actions = [
            "Use higher-fit metros for bigger-format destination sites.",
            "Use the partner stack to shortlist brokers, architects, and fit-out vendors in the top area.",
            "Keep support inventory and trial formats smaller in lower-ranked cities.",
            "Validate plot economics against city income and category demand before final approval."
        ]
    elif tool_slug == "localization-check":
        summary = f"Localization for {company_name} should start in {lead_city} {route_prefix}, keeping the core offer intact while adapting the market-facing layer for that catchment."
        insights = [
            f"Products or services to localize carefully: {products}.",
            f"Lead test city to prioritize first: {lead_city}.",
            "Localization should focus on naming, support assortment, and communication rather than changing the core brand too early."
        ]
        actions = [
            "Adapt product naming only where clarity improves conversion.",
            "Localize support items before localizing flagship products.",
            f"Create city-specific communication for the first rollout cluster in {lead_city}."
        ]
    elif tool_slug == "competitor-radar":
        summary = f"Competitor benchmarking for {company_name} should start in {lead_city} {route_prefix}, where the demand and adoption signals are strongest."
        insights = [
            f"Primary business model used for benchmarking: {intelligence.matched_business_type}.",
            f"The first competitive pressure test should happen in {lead_city}.",
            f"Public product context available for comparison: {products}."
        ]
        actions = [
            "Track city-wise price, format, and assortment depth.",
            "Track top 2 micro-markets inside the lead city, not just the city name.",
            "Compare local players and international players separately.",
            f"Use {lead_city} first, then extend the competitive intelligence layer into {next_cities}."
        ]
    elif tool_slug == "partner-network":
        summary = f"REVANTA mapped the first local execution stack for {company_name} around {lead_area}, {lead_city} {route_prefix}."
        insights = [
            f"Lead city: {lead_city}.",
            f"Lead micro-markets: {micro_market_names}.",
            f"Business model: {intelligence.matched_business_type}.",
            f"Core offer for partner planning: {products}.",
        ]
        actions = [
            "Open broker, designer, and fabrication searches from the top area first.",
            "Use category-specific vendors only after the location shortlist is narrowed down.",
            "Lock branding, interiors, and fit-out vendors before the lease finalization stage."
        ]
    else:
        summary = f"A phased rollout for {company_name} should begin with {lead_city} {route_prefix} and expand only after the first cluster performs."
        insights = [
            f"Phase 1 city cluster starts with {lead_city}.",
            f"Phase 1 micro-markets: {micro_market_names}.",
            f"Core products or services for first rollout: {products}.",
            *intelligence.store_strategy[:1],
        ]
        actions = [
            "Launch one flagship city and two support cities first.",
            "Validate the first micro-market before duplicating the format in the same city.",
            "Measure conversion, payback, and repeat behavior monthly.",
            f"Add the next cluster in {next_cities} only after the first wave meets targets."
        ]

    return StrategyToolResponse(
        tool_slug=tool_slug,
        title=title,
        business_type=intelligence.matched_business_type,
        product_focus=product_focus,
        summary=summary,
        decision=intelligence.direct_answer,
        insights=insights,
        actions=actions,
        watchouts=intelligence.strategic_watchouts,
        next_moves=intelligence.next_moves,
        focus_city=intelligence.focus_city,
        micro_markets=intelligence.micro_markets,
        locality_transparency_label=intelligence.locality_transparency_label,
        locality_transparency_note=intelligence.locality_transparency_note,
        partner_stack=partner_stack,
        recommended_cities=intelligence.recommended_cities,
        source_urls=intelligence.source_urls,
    )
