export const PLAN_RANK: Record<string, number> = {
  core: 1,
  growth: 2,
  setup: 3,
  "setup+": 3
};

export function normalizePlanId(planId?: string | null): string {
  return (planId || "").trim().toLowerCase();
}

export function planRank(planId?: string | null): number {
  const normalized = normalizePlanId(planId);
  return PLAN_RANK[normalized] ?? 0;
}

export function hasPlanAccess(currentPlanId: string | null | undefined, requiredPlanId: string): boolean {
  return planRank(currentPlanId) >= planRank(requiredPlanId);
}
