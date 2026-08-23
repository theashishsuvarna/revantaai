import { IntakePayload } from "@/lib/types";
import { planRank } from "@/lib/subscription";

export type SmartWorkspaceCard = {
  label: string;
  title: string;
  copy: string;
};

export function deriveBusinessLens(payload?: IntakePayload | null): string {
  if (!payload) {
    return "General brand redevelopment";
  }

  const category = (payload.company_intel_industry || payload.category || "").trim();
  const goal = (payload.notes || "").trim().toLowerCase();
  const format = (payload.preferred_format || "").trim();

  if (goal.includes("premium") || goal.includes("luxury")) {
    return `${category || "Brand"} premium-entry strategy`;
  }
  if (goal.includes("repeat") || goal.includes("frequency") || goal.includes("everyday")) {
    return `${category || "Brand"} repeat-demand growth strategy`;
  }
  if (format) {
    return `${category || "Brand"} ${format} rollout strategy`;
  }
  return `${category || "Brand"} India market entry strategy`;
}

export function recommendedToolSlugs(payload?: IntakePayload | null, planId?: string | null): string[] {
  const rank = planRank(planId);
  const businessType = (payload?.company_intel_industry || payload?.category || "").toLowerCase();
  const goal = (payload?.notes || "").toLowerCase();
  const format = (payload?.preferred_format || "").toLowerCase();

  const picks: string[] = [];

  const add = (slug: string, minRank = 1) => {
    if (rank >= minRank && !picks.includes(slug)) {
      picks.push(slug);
    }
  };

  add("market-sizing", 1);
  add("pricing-ladder", 1);

  if (businessType.includes("automotive") || businessType.includes("fashion") || businessType.includes("retail")) {
    add("location-planner", 2);
    add("store-locator", 2);
  }

  if (goal.includes("local") || goal.includes("adapt") || goal.includes("india-specific")) {
    add("localization-check", 2);
  }

  if (goal.includes("competition") || goal.includes("position") || goal.includes("differentiate")) {
    add("competitor-radar", 2);
  }

  if (format.includes("showroom") || format.includes("mall") || format.includes("store") || format.includes("hybrid")) {
    add("store-locator", 2);
  }

  if (format.includes("plot") || format.includes("destination") || format.includes("large") || format.includes("flagship")) {
    add("plot-viewer", 3);
  }

  if (goal.includes("rollout") || goal.includes("phase") || goal.includes("expand") || goal.includes("cluster")) {
    add("rollout-simulator", 3);
  }

  if (goal.includes("launch") || goal.includes("vendor") || goal.includes("property") || goal.includes("interior") || goal.includes("branding")) {
    add("partner-network", 3);
  }

  return picks.slice(0, 4);
}

export function buildSmartWorkspaceCards(payload?: IntakePayload | null): SmartWorkspaceCard[] {
  const company = (payload?.company_name || "This company").trim() || "This company";
  const category = (payload?.company_intel_industry || payload?.category || "brand").trim() || "brand";
  const goal = (payload?.notes || "").trim();
  const format = (payload?.preferred_format || "hybrid").trim();
  const target = (payload?.target_region || "India").trim();

  return [
    {
      label: "Strategic lens",
      title: deriveBusinessLens(payload),
      copy: goal || `${company} is being aligned to a sharper ${category.toLowerCase()} move for ${target}.`,
    },
    {
      label: "Execution focus",
      title: `${format} launch format`,
      copy: `REVANTA will keep location, tools, and partner discovery aligned to a ${format.toLowerCase()} execution model.`,
    },
    {
      label: "Intelligence memory",
      title: `${company} stays active across the workspace`,
      copy: "Chat, tools, reports, and progress all reuse the same company and goal context instead of starting from scratch every time.",
    },
  ];
}

export function toolRelevanceNote(slug: string, payload?: IntakePayload | null): string {
  const company = payload?.company_name?.trim() || "this company";
  const category = (payload?.company_intel_industry || payload?.category || "brand").trim();
  const goal = (payload?.notes || "").toLowerCase();
  const format = (payload?.preferred_format || "").toLowerCase();

  if (slug === "market-sizing") {
    return `Use this first to confirm where ${company} should enter before spreading the launch too wide.`;
  }

  if (slug === "pricing-ladder") {
    return `Best when ${company} needs a clear India pricing ladder for ${category.toLowerCase()} demand.`;
  }

  if (slug === "location-planner") {
    return `Best when the decision depends on the first city, city sequence, and rollout format.`;
  }

  if (slug === "store-locator") {
    return `Use this when ${format || "store-led"} rollout depends on exact zones inside the lead city.`;
  }

  if (slug === "plot-viewer") {
    return `Useful when larger-format, flagship, or owned-plot expansion needs a sharper property view.`;
  }

  if (slug === "partner-network") {
    return `Use this when ${company} is close to execution and needs brokers, designers, interiors, and local vendor discovery.`;
  }

  if (slug === "localization-check") {
    return goal.includes("local") || goal.includes("india")
      ? `This fits the current goal because the profile is asking for India-facing adaptation, not just launch geography.`
      : `Use this to adapt offer, naming, and communication without changing the brand core too early.`;
  }

  if (slug === "competitor-radar") {
    return `Best when the next decision is how ${company} should position against local category pressure.`;
  }

  if (slug === "rollout-simulator") {
    return `Use this after the first city is clear and the next question becomes phased rollout and execution control.`;
  }

  return `Use this tool to deepen the ${category.toLowerCase()} strategy for ${company}.`;
}
