import { IntakePayload, IntakeRecord } from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000/api/v1";

const emptyIntakePayload: IntakePayload = {
  company_name: "",
  offering_type: "product",
  category: "",
  origin_region: "",
  target_region: "India",
  monthly_budget: "",
  preferred_format: "hybrid",
  has_owned_plot: "no",
  plot_area_sqft: "",
  rental_budget: "",
  notes: "",
  company_intel_summary: "",
  company_intel_source: "",
  company_intel_industry: "",
  company_intel_products: [],
  company_intel_revenue_streams: [],
  company_intel_positioning: ""
};

async function parseError(response: Response): Promise<never> {
  try {
    const data = (await response.json()) as { detail?: string; message?: string };
    throw new Error(data.detail || data.message || `Request failed: ${response.status}`);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(`Request failed: ${response.status}`);
  }
}

export function createEmptyIntake(): IntakePayload {
  return { ...emptyIntakePayload };
}

export function companyGoal(payload?: IntakePayload | null): string {
  return payload?.notes?.trim() || "";
}

export function buildWorkspaceBrief(payload?: IntakePayload | null): string {
  if (!payload) {
    return "";
  }

  const parts = [payload.company_name.trim()];

  if (payload.company_intel_industry.trim()) {
    parts.push(`Industry: ${payload.company_intel_industry.trim()}`);
  } else if (payload.category.trim()) {
    parts.push(`Category: ${payload.category.trim()}`);
  }

  if (companyGoal(payload)) {
    parts.push(`Goal: ${companyGoal(payload)}`);
  }

  if (payload.origin_region.trim()) {
    parts.push(`Origin region: ${payload.origin_region.trim()}`);
  }

  if (payload.target_region.trim()) {
    parts.push(`Target region: ${payload.target_region.trim()}`);
  }

  if (payload.preferred_format.trim()) {
    parts.push(`Preferred format: ${payload.preferred_format.trim()}`);
  }

  if (payload.monthly_budget.trim()) {
    parts.push(`Monthly budget: ${payload.monthly_budget.trim()}`);
  }

  if (payload.rental_budget.trim()) {
    parts.push(`Rental budget: ${payload.rental_budget.trim()}`);
  }

  if (payload.has_owned_plot.trim()) {
    parts.push(`Owned plot: ${payload.has_owned_plot.trim()}`);
  }

  return parts.filter(Boolean).join(". ");
}

export async function fetchCurrentIntake(token?: string): Promise<IntakeRecord | null> {
  if (!token) {
    return null;
  }

  const response = await fetch(`${API_BASE}/intake/current`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    cache: "no-store"
  });

  if (!response.ok) {
    return null;
  }

  return (await response.json()) as IntakeRecord | null;
}

export async function saveCurrentIntake(token: string, payload: IntakePayload): Promise<IntakeRecord> {
  const response = await fetch(`${API_BASE}/intake/current`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    cache: "no-store",
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    return parseError(response);
  }

  const result = (await response.json()) as { intake: IntakeRecord };
  return result.intake;
}
