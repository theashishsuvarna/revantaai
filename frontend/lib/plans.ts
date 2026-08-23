export type PlanConfig = {
  id: "core" | "growth" | "setup";
  name: string;
  monthlyAmount: number;
  durationMonths: number;
  description: string;
  points: string[];
};

export type PricingSummary = {
  baseAmount: number;
  gstAmount: number;
  totalAmount: number;
  discountAmount: number;
  appliedCoupon: string | null;
  paymentLabel: string;
};

export const planCatalog: PlanConfig[] = [
  {
    id: "core",
    name: "Core",
    monthlyAmount: 39000,
    durationMonths: 12,
    description: "Pricing architecture and market-entry controls.",
    points: ["Pricing ladder", "Market-entry brief", "India city shortlist"]
  },
  {
    id: "growth",
    name: "Growth",
    monthlyAmount: 99000,
    durationMonths: 12,
    description: "Product mix, channel scale, and city sequencing.",
    points: ["Everything in Core", "Product mix", "Channel and conversion strategy"]
  },
  {
    id: "setup",
    name: "Setup+",
    monthlyAmount: 249000,
    durationMonths: 12,
    description: "Full rollout command with execution depth.",
    points: ["Everything in Growth", "Store and plot guidance", "Reports and rollout control"]
  }
];

const couponMap: Record<string, PlanConfig["id"]> = {
  CORE12: "core",
  GROWTHPLUS: "growth",
  SETUP100: "setup"
};

export function getPlanConfig(planId: string): PlanConfig {
  return planCatalog.find((plan) => plan.id === planId) || planCatalog[0];
}

export function resolvePricing(planId: string, couponCode: string, paymentMode: string): PricingSummary {
  const plan = getPlanConfig(planId);
  const normalizedCoupon = couponCode.trim().toUpperCase();
  const baseAmount = plan.monthlyAmount * plan.durationMonths;
  const gstAmount = Math.round(baseAmount * 0.18);
  const couponMatch = couponMap[normalizedCoupon];
  const fullDemoUnlock = couponMatch === plan.id;
  const discountAmount = fullDemoUnlock ? baseAmount + gstAmount : 0;
  const totalAmount = Math.max(0, baseAmount + gstAmount - discountAmount);

  let paymentLabel = "UPI Transfer";
  if (fullDemoUnlock) {
    paymentLabel = "Coupon Access";
  } else if (paymentMode === "autodebit") {
    paymentLabel = "UPI Auto-Debit";
  }

  return {
    baseAmount,
    gstAmount,
    totalAmount,
    discountAmount,
    appliedCoupon: fullDemoUnlock ? normalizedCoupon : null,
    paymentLabel
  };
}

export function subscriptionPaymentLabel(args: {
  couponCode?: string | null;
  totalAmount?: number | null;
  autoDebitEnabled?: boolean;
  utr?: string | null;
}): string {
  if ((args.couponCode || "").trim() && Number(args.totalAmount || 0) === 0) {
    return "Coupon Access";
  }
  if (args.autoDebitEnabled) {
    return "UPI Auto-Debit";
  }
  if ((args.utr || "").trim()) {
    return "UPI Transfer";
  }
  return "Pending Setup";
}
