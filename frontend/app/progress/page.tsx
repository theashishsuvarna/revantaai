"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { fetchCurrentSubscription } from "@/lib/account";
import { buildWorkspaceBrief, companyGoal, fetchCurrentIntake } from "@/lib/intake";
import { fetchCompanyIntelligence } from "@/lib/intelligence";
import { CompanyIntelligenceResponse, IntakeRecord, Subscription } from "@/lib/types";
import { useUserStore } from "@/store/userStore";

export default function ProgressPage() {
  const router = useRouter();
  const token = useUserStore((state) => state.token);

  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [intake, setIntake] = useState<IntakeRecord | null>(null);
  const [intelligence, setIntelligence] = useState<CompanyIntelligenceResponse | null>(null);
  const activeRequest = useRef<boolean>(true);

  useEffect(() => {
    if (token != null) {
      return;
    }
    router.replace("/login?returnTo=%2Fprogress");
  }, [token, router]);

  useEffect(() => {
    activeRequest.current = true;
    if (token == null) {
      return;
    }

    void (async () => {
      const [currentSubscription, currentIntake] = await Promise.all([
        fetchCurrentSubscription(token),
        fetchCurrentIntake(token)
      ]);
      if (!Boolean(activeRequest.current)) {
        return;
      }
      setSubscription(currentSubscription);
      setIntake(currentIntake);

      const brief = buildWorkspaceBrief(currentIntake?.payload);
      if (currentSubscription?.status === "active" && brief.trim() !== "") {
        const response = await fetchCompanyIntelligence(brief);
        if (!Boolean(activeRequest.current)) {
          return;
        }
        setIntelligence(response);
      }
    })();

    return () => {
      activeRequest.current = false;
    };
  }, [token]);

  const activeSubscription = !!subscription && subscription.status === "active";
  const readiness = useMemo(() => {
    if (activeSubscription === false) {
      return 32;
    }
    const cityBoost = intelligence?.recommended_cities[0]?.fit_score || 0;
    return Math.min(96, Math.max(68, cityBoost));
  }, [activeSubscription, intelligence]);

  if (token == null) {
    return null;
  }

  if (activeSubscription === false) {
    return (
      <div className="page-stack">
        <section className="mono-panel p-6 sm:p-8">
          <p className="mono-kicker">Progress</p>
          <h1 className="section-title">Activate access to track company progress</h1>
          <p className="mono-copy">Progress view opens after subscription activation because it depends on the active workspace company.</p>
          <div className="action-row mt-4">
            <Link href="/profile" className="btn-black">
              Activate in Profile
            </Link>
            <Link href="/workspace" className="btn-ghost">
              Back to Workspace
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.05s" }}>
        <p className="mono-kicker">Progress</p>
        <h1 className="section-title">{intake?.payload.company_name || subscription?.company_name || "Active company"}</h1>
        <p className="mono-copy max-w-4xl">{companyGoal(intake?.payload) || "Execution goal is being prepared from the saved company profile."}</p>
      </section>

      <section className="grid grid-3d gap-3 md:grid-cols-4">
        {[
          { label: "Readiness", value: `${readiness}/100` },
          { label: "Current Plan", value: subscription?.plan_name || "-" },
          { label: "Primary City", value: intelligence?.recommended_cities[0]?.city || "Loading..." },
          { label: "Business Type", value: intelligence?.matched_business_type || "Loading..." }
        ].map((item, index) => (
          <article key={item.label} className="mono-panel lift-card reveal p-5" style={{ animationDelay: `${0.1 + index * 0.04}s` }}>
            <p className="mono-kicker">{item.label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">{item.value}</p>
          </article>
        ))}
      </section>

      <section className="grid grid-3d gap-3 xl:grid-cols-[0.9fr_1.1fr]">
        <article className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.22s" }}>
          <p className="mono-kicker">Execution stages</p>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-zinc-700">
            <li>- Company context saved in profile</li>
            <li>- Subscription and access activated</li>
            <li>- India-fit city ranking generated from live company intelligence</li>
            <li>- Tool outputs ready for pricing, location, plot, and rollout work</li>
          </ul>
        </article>

        <article className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.26s" }}>
          <p className="mono-kicker">City priority queue</p>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {(intelligence?.recommended_cities || []).slice(0, 3).map((city) => (
              <article key={`${city.city}-${city.state}`} className="rounded-[1.25rem] border border-zinc-200 bg-white p-4">
                <p className="mono-kicker">{city.launch_role}</p>
                <p className="mt-2 text-lg font-semibold text-zinc-950">{city.city}</p>
                <p className="text-sm text-zinc-600">{city.state}</p>
                <p className="mt-2 text-sm text-zinc-700">Fit {city.fit_score ?? "-"}/100</p>
              </article>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
