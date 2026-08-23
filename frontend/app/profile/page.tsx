"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { activateSubscription, fetchCurrentSubscription } from "@/lib/account";
import { createEmptyIntake, fetchCurrentIntake, saveCurrentIntake } from "@/lib/intake";
import { getPlanConfig, planCatalog, resolvePricing, subscriptionPaymentLabel } from "@/lib/plans";
import { IntakePayload, Subscription } from "@/lib/types";
import { useUserStore } from "@/store/userStore";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function formatCurrency(value: number): string {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

const formatOptions = [
  { value: "hybrid", label: "Hybrid rollout" },
  { value: "mall", label: "Mall-led" },
  { value: "high-street", label: "High-street retail" },
  { value: "kiosk", label: "Kiosk or compact format" },
  { value: "experience-centre", label: "Experience centre" }
];

const paymentOptions = [
  { value: "coupon", label: "Coupon access" },
  { value: "upi", label: "UPI transfer" },
  { value: "autodebit", label: "UPI auto-debit" }
] as const;

export default function ProfilePage() {
  const router = useRouter();
  const token = useUserStore((state) => state.token);
  const name = useUserStore((state) => state.name) || "Workspace User";
  const email = useUserStore((state) => state.email) || "-";

  const [subscription, setSubscription] = useState<Subscription | null | undefined>(undefined);
  const [intake, setIntake] = useState<IntakePayload>(createEmptyIntake());
  const [planId, setPlanId] = useState<"core" | "growth" | "setup">("core");
  const [paymentMode, setPaymentMode] = useState<"coupon" | "upi" | "autodebit">("coupon");
  const [couponCode, setCouponCode] = useState("");
  const [transactionRef, setTransactionRef] = useState("");
  const [autoDebitDay, setAutoDebitDay] = useState(5);
  const [pageError, setPageError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isActivatingPlan, setIsActivatingPlan] = useState(false);

  useEffect(() => {
    if (token) {
      return;
    }
    router.replace("/login?returnTo=%2Fprofile");
  }, [token, router]);

  useEffect(() => {
    let active = true;
    if (!token) {
      return;
    }

    void (async () => {
      const [currentSubscription, currentIntake] = await Promise.all([
        fetchCurrentSubscription(token),
        fetchCurrentIntake(token)
      ]);

      if (!active) {
        return;
      }

      setSubscription(currentSubscription);
      setIntake(currentIntake?.payload || createEmptyIntake());

      if (currentSubscription?.plan_id === "core" || currentSubscription?.plan_id === "growth" || currentSubscription?.plan_id === "setup") {
        setPlanId(currentSubscription.plan_id);
      }

      if (currentSubscription?.coupon_code) {
        setCouponCode(currentSubscription.coupon_code);
      }

      if (currentSubscription?.auto_debit_enabled) {
        setPaymentMode("autodebit");
        setAutoDebitDay(currentSubscription.auto_debit_day);
      } else if ((currentSubscription?.coupon_code || "").trim() && currentSubscription?.total_amount === 0) {
        setPaymentMode("coupon");
      } else if ((currentSubscription?.utr || "").trim()) {
        setPaymentMode("upi");
        setTransactionRef(currentSubscription?.utr || "");
      }
    })();

    return () => {
      active = false;
    };
  }, [token]);

  const activeSubscription = !!subscription && subscription.status === "active";
  const pricing = resolvePricing(planId, couponCode, paymentMode);
  const currentPlan = getPlanConfig(planId);
  const companyName = intake.company_name.trim() || subscription?.company_name || "No company linked yet";
  const mandate = intake.notes.trim() || "Define the market move here so chat, tools, progress, and reports stay aligned to one business requirement.";
  const companyProducts = intake.company_intel_products.length > 0 ? intake.company_intel_products : [];

  const profileStats = useMemo(
    () => [
      {
        label: "Access",
        value: subscription === undefined ? "Loading" : activeSubscription ? subscription.plan_name : "Inactive",
        note: activeSubscription && subscription ? `Live till ${formatDate(subscription.ends_at)}` : "Activate access when the business brief is ready"
      },
      {
        label: "Account",
        value: name,
        note: email
      },
      {
        label: "Payment",
        value: subscription ? subscriptionPaymentLabel(subscription) : pricing.paymentLabel,
        note: pricing.totalAmount === 0 ? "Coupon-ready access" : "12-month market workspace"
      }
    ],
    [activeSubscription, email, name, pricing.paymentLabel, pricing.totalAmount, subscription]
  );

  if (!token) {
    return null;
  }

  const updateField = <K extends keyof IntakePayload>(key: K, value: IntakePayload[K]) => {
    setIntake((prev) => ({ ...prev, [key]: value }));
  };

  const saveCompanyProfile = async () => {
    setPageError(null);
    setSaveMessage(null);

    if (!intake.company_name.trim()) {
      setPageError("Add the company or brand first.");
      return;
    }

    if (!intake.notes.trim()) {
      setPageError("Add the exact requirement so REVANTA can tailor every answer to the same business move.");
      return;
    }

    setIsSavingProfile(true);
    try {
      const record = await saveCurrentIntake(token, {
        ...intake,
        company_name: intake.company_name.trim(),
        target_region: intake.target_region.trim() || "India",
        origin_region: intake.origin_region.trim(),
        notes: intake.notes.trim()
      });
      setIntake(record.payload);
      setSaveMessage("Business brief saved. REVANTA will use this same context across chat, tools, progress, and reports.");
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Could not save the business brief.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const activatePlan = async () => {
    setPageError(null);
    setSaveMessage(null);

    if (!intake.company_name.trim()) {
      setPageError("Save the business brief first so the workspace access attaches to the right company.");
      return;
    }

    if (!intake.notes.trim()) {
      setPageError("Save the company requirement before activating access.");
      return;
    }

    if (pricing.totalAmount > 0 && paymentMode === "upi" && !transactionRef.trim()) {
      setPageError("Add the UPI reference or use a valid coupon code.");
      return;
    }

    setIsActivatingPlan(true);
    try {
      const nextSubscription = await activateSubscription(token, {
        plan_id: currentPlan.id,
        plan_name: currentPlan.name,
        cycle: "yearly",
        duration_months: currentPlan.durationMonths,
        base_amount: pricing.baseAmount,
        gst_amount: pricing.gstAmount,
        total_amount: pricing.totalAmount,
        coupon_code: pricing.appliedCoupon,
        discount_amount: pricing.discountAmount || null,
        company_name: intake.company_name.trim(),
        utr: pricing.totalAmount === 0 ? `COUPON-${(pricing.appliedCoupon || currentPlan.id).toUpperCase()}` : transactionRef.trim(),
        auto_debit_enabled: paymentMode === "autodebit",
        auto_debit_day: autoDebitDay,
        upi_id: "9372169983@upi"
      });
      setSubscription(nextSubscription);
      setSaveMessage(`${currentPlan.name} access is now active for ${intake.company_name.trim()}. Open workspace, chat, tools, reports, and progress from here.`);
      router.refresh();
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Could not activate access.");
    } finally {
      setIsActivatingPlan(false);
    }
  };

  return (
    <div className="page-stack">
      <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.04s" }}>
        <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="mono-kicker">Business control</p>
            <h1 className="section-title">{companyName}</h1>
            <p className="mono-copy max-w-4xl">{mandate}</p>
            <div className="mt-5 action-row">
              <Link href="/workspace" className="btn-black">
                Workspace
              </Link>
              <Link href="/studio/chat" className="btn-ghost">
                Chat
              </Link>
              <Link href="/studio/tools" className="btn-ghost">
                Tools
              </Link>
              {activeSubscription ? (
                <>
                  <Link href="/progress" className="btn-ghost">
                    Progress
                  </Link>
                  <Link href="/reports" className="btn-ghost">
                    Reports
                  </Link>
                </>
              ) : null}
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-1">
            {profileStats.map((item) => (
              <article key={item.label} className="rounded-[1.5rem] border border-zinc-200 bg-white p-5">
                <p className="mono-kicker">{item.label}</p>
                <p className="mt-2 text-lg font-semibold tracking-tight text-zinc-950">{item.value}</p>
                <p className="mt-1 text-sm leading-6 text-zinc-600">{item.note}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-3d gap-3 xl:grid-cols-[1.08fr_0.92fr]">
        <article className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.08s" }}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="mono-kicker">Business brief</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">Define the exact market move</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-600">
                Keep the requirement specific. If the company wants to move from Delhi to Mumbai, open a shawarma outlet in Bandra, or expand a local brand into Pune, write it here once and REVANTA will carry the same context across every page.
              </p>
            </div>
            <button
              type="button"
              onClick={saveCompanyProfile}
              className="btn-black disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSavingProfile}
            >
              {isSavingProfile ? "Saving..." : "Save brief"}
            </button>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <label className="block space-y-2 sm:col-span-2">
              <span className="mono-kicker">Company or brand</span>
              <input
                value={intake.company_name}
                onChange={(event) => updateField("company_name", event.target.value)}
                className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-900"
                placeholder="BMW, local shawarma chain, premium cafe brand, salon network"
              />
            </label>

            <label className="block space-y-2 sm:col-span-2">
              <span className="mono-kicker">Requirement</span>
              <textarea
                value={intake.notes}
                onChange={(event) => updateField("notes", event.target.value)}
                rows={5}
                className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-900"
                placeholder="Example: expand from Delhi to Mumbai, identify the best locality, suggest the right launch format, shortlist the right products, and set a practical India pricing structure."
              />
            </label>

            <label className="block space-y-2">
              <span className="mono-kicker">Origin region</span>
              <input
                value={intake.origin_region}
                onChange={(event) => updateField("origin_region", event.target.value)}
                className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-900"
                placeholder="Delhi / Dubai / Pune / Current market"
              />
            </label>

            <label className="block space-y-2">
              <span className="mono-kicker">Target region</span>
              <input
                value={intake.target_region}
                onChange={(event) => updateField("target_region", event.target.value)}
                className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-900"
                placeholder="Mumbai / India / South India / Bengaluru"
              />
            </label>

            <label className="block space-y-2">
              <span className="mono-kicker">Preferred format</span>
              <select
                value={intake.preferred_format}
                onChange={(event) => updateField("preferred_format", event.target.value)}
                className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-900"
              >
                {formatOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-2">
              <span className="mono-kicker">Monthly business budget</span>
              <input
                value={intake.monthly_budget}
                onChange={(event) => updateField("monthly_budget", event.target.value)}
                className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-900"
                placeholder="₹5,00,000"
              />
            </label>

            <label className="block space-y-2">
              <span className="mono-kicker">Rental budget / month</span>
              <input
                value={intake.rental_budget}
                onChange={(event) => updateField("rental_budget", event.target.value)}
                className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-900"
                placeholder="₹2,00,000"
              />
            </label>

            <label className="block space-y-2">
              <span className="mono-kicker">Owned plot</span>
              <select
                value={intake.has_owned_plot}
                onChange={(event) => updateField("has_owned_plot", event.target.value)}
                className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-900"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </label>

            <label className="block space-y-2">
              <span className="mono-kicker">Plot area sqft</span>
              <input
                value={intake.plot_area_sqft}
                onChange={(event) => updateField("plot_area_sqft", event.target.value)}
                className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-900"
                placeholder="Optional"
              />
            </label>
          </div>
        </article>

        <article className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.12s" }}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="mono-kicker">Market access</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">Commercial plan</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-600">
                Activate the right access level for the current company. This controls which tools, reports, and execution layers open inside the workspace.
              </p>
            </div>
            <button
              type="button"
              onClick={activatePlan}
              className="btn-black disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isActivatingPlan}
            >
              {isActivatingPlan ? "Activating..." : activeSubscription ? "Update access" : "Activate access"}
            </button>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {planCatalog.map((plan) => {
              const selected = plan.id === planId;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setPlanId(plan.id)}
                  className={`rounded-[1.5rem] border p-5 text-left transition ${
                    selected ? "border-zinc-950 bg-zinc-950 text-white" : "border-zinc-200 bg-white text-zinc-950 hover:border-zinc-900"
                  }`}
                >
                  <p className={`mono-kicker ${selected ? "text-zinc-300" : ""}`}>{plan.name}</p>
                  <p className="mt-2 text-2xl font-semibold tracking-tight">{formatCurrency(plan.monthlyAmount)}/month</p>
                  <p className={`mt-3 text-sm leading-6 ${selected ? "text-zinc-300" : "text-zinc-600"}`}>{plan.description}</p>
                  <div className="mt-4 space-y-2 text-sm leading-6">
                    {plan.points.map((point) => (
                      <p key={point}>{selected ? "•" : "-"} {point}</p>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <label className="block space-y-2">
              <span className="mono-kicker">Payment type</span>
              <select
                value={paymentMode}
                onChange={(event) => setPaymentMode(event.target.value as typeof paymentMode)}
                className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-900"
              >
                {paymentOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-2">
              <span className="mono-kicker">Coupon code</span>
              <input
                value={couponCode}
                onChange={(event) => setCouponCode(event.target.value)}
                className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-900"
                placeholder="CORE12 / GROWTHPLUS / SETUP100"
              />
            </label>

            <label className="block space-y-2">
              <span className="mono-kicker">Payment reference</span>
              <input
                value={transactionRef}
                onChange={(event) => setTransactionRef(event.target.value)}
                className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-900"
                placeholder={pricing.totalAmount === 0 ? "Auto-filled for coupon access" : "Enter UPI reference"}
                disabled={pricing.totalAmount === 0}
              />
            </label>

            <label className="block space-y-2">
              <span className="mono-kicker">Auto-debit day</span>
              <input
                type="number"
                min={1}
                max={28}
                value={autoDebitDay}
                onChange={(event) => setAutoDebitDay(Number(event.target.value) || 5)}
                className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-900"
              />
            </label>
          </div>

          <div className="mt-6 rounded-[1.5rem] border border-zinc-200 bg-zinc-50/80 p-5">
            <div className="grid gap-3 md:grid-cols-4">
              <div>
                <p className="mono-kicker">Plan</p>
                <p className="mt-2 text-lg font-semibold tracking-tight text-zinc-950">{currentPlan.name} · 12 months</p>
              </div>
              <div>
                <p className="mono-kicker">Base</p>
                <p className="mt-2 text-lg font-semibold tracking-tight text-zinc-950">{formatCurrency(pricing.baseAmount)}</p>
              </div>
              <div>
                <p className="mono-kicker">Discount</p>
                <p className="mt-2 text-lg font-semibold tracking-tight text-zinc-950">{formatCurrency(pricing.discountAmount)}</p>
              </div>
              <div>
                <p className="mono-kicker">Payable</p>
                <p className="mt-2 text-lg font-semibold tracking-tight text-zinc-950">{formatCurrency(pricing.totalAmount)}</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-zinc-700">
              Payment mode: <span className="font-semibold text-zinc-950">{pricing.paymentLabel}</span>. UPI collection is linked to <span className="font-semibold text-zinc-950">9372169983@upi</span>.
            </p>
          </div>
        </article>
      </section>

      <section className="grid grid-3d gap-3 xl:grid-cols-[1fr_0.95fr]">
        <article className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.16s" }}>
          <p className="mono-kicker">Verified intelligence</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">What REVANTA already knows</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-5">
              <p className="mono-kicker">Company layer</p>
              <p className="mt-2 text-lg font-semibold tracking-tight text-zinc-950">
                {intake.company_intel_industry || intake.category || "Not verified yet"}
              </p>
              <p className="mt-3 text-sm leading-6 text-zinc-700">
                {intake.company_intel_summary || "Save the company brief and REVANTA will attach the verified company layer here."}
              </p>
              {intake.company_intel_source ? (
                <a href={intake.company_intel_source} target="_blank" rel="noreferrer" className="mt-4 inline-flex text-sm font-semibold text-zinc-950 underline underline-offset-4">
                  Open source
                </a>
              ) : null}
            </div>
            <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-5">
              <p className="mono-kicker">Actual products or services</p>
              {companyProducts.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {companyProducts.map((item) => (
                    <span key={item} className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700">
                      {item}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm leading-6 text-zinc-700">Products will appear after the company intelligence layer is attached.</p>
              )}
            </div>
          </div>
        </article>

        <article className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.2s" }}>
          <p className="mono-kicker">Connected workflow</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">Where this brief goes next</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              {
                title: "Workspace",
                copy: "See the active company, smart brief cards, and the next decision tools.",
                href: "/workspace"
              },
              {
                title: "Chat",
                copy: "Ask follow-up questions and keep the same company context alive across turns.",
                href: "/studio/chat"
              },
              {
                title: "Tools",
                copy: "Run location, pricing, plot, partner, and rollout decisions on the same brief.",
                href: "/studio/tools"
              },
              {
                title: activeSubscription ? "Reports" : "Pricing",
                copy: activeSubscription
                  ? "Review city, product, pricing, area, and rollout outputs in structured report format."
                  : "Activate the right access tier before opening progress and reports.",
                href: activeSubscription ? "/reports" : "/pricing"
              }
            ].map((item) => (
              <Link key={item.title} href={item.href} className="rounded-[1.5rem] border border-zinc-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-zinc-900">
                <p className="mono-kicker">Open page</p>
                <h3 className="mt-2 text-xl font-semibold tracking-tight text-zinc-950">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-zinc-700">{item.copy}</p>
              </Link>
            ))}
          </div>
        </article>
      </section>

      {pageError ? <p className="text-sm font-semibold text-red-600">{pageError}</p> : null}
      {saveMessage ? <p className="text-sm font-semibold text-emerald-700">{saveMessage}</p> : null}
    </div>
  );
}
