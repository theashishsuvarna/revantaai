"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { fetchCurrentSubscription } from "@/lib/account";
import { buildWorkspaceBrief, companyGoal, fetchCurrentIntake } from "@/lib/intake";
import { fetchCompanyIntelligence } from "@/lib/intelligence";
import { CompanyIntelligenceResponse, IntakeRecord, Subscription } from "@/lib/types";
import { useUserStore } from "@/store/userStore";

export default function ReportsPage() {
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
    router.replace("/login?returnTo=%2Freports");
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

  if (token == null) {
    return null;
  }

  if (activeSubscription === false) {
    return (
      <div className="page-stack">
        <section className="mono-panel p-6 sm:p-8">
          <p className="mono-kicker">Reports</p>
          <h1 className="section-title">Activate access to open reports</h1>
          <p className="mono-copy">Reports are generated from the saved company context and subscriber workspace access.</p>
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
        <p className="mono-kicker">Reports</p>
        <h1 className="section-title">{intake?.payload.company_name || subscription?.company_name || "Company reports"}</h1>
        <p className="mono-copy max-w-4xl">{companyGoal(intake?.payload) || "Reports are generated from the active workspace company."}</p>
      </section>

      <section className="grid grid-3d gap-3 md:grid-cols-2">
        <article className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.1s" }}>
          <p className="mono-kicker">Company report</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">{intelligence?.matched_brand?.brand || intake?.payload.company_name || "Loading..."}</p>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-zinc-700">
            {(intelligence?.bullets || []).slice(0, 4).map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </article>

        <article className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.14s" }}>
          <p className="mono-kicker">India launch report</p>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-zinc-700">
            {(intelligence?.recommended_cities || []).slice(0, 4).map((city) => (
              <li key={`${city.city}-${city.state}`}>- {city.city}, {city.state} | {city.launch_role} | fit {city.fit_score ?? "-"}/100</li>
            ))}
          </ul>
        </article>

        <article className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.18s" }}>
          <p className="mono-kicker">Product focus report</p>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-zinc-700">
            {(intelligence?.launch_products || intelligence?.matched_brand?.top_products || []).slice(0, 6).map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </article>

        <article className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.22s" }}>
          <p className="mono-kicker">Pricing report</p>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-zinc-700">
            {(intelligence?.pricing_strategy || []).slice(0, 4).map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </article>

        <article className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.26s" }}>
          <p className="mono-kicker">Ambassador fit</p>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-zinc-700">
            {(intelligence?.ambassador_suggestions || []).slice(0, 4).map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </article>

        <article className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.28s" }}>
          <p className="mono-kicker">Micro-market report</p>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-zinc-700">
            {(intelligence?.micro_markets || []).slice(0, 4).map((item) => (
              <li key={`${item.city}-${item.area_name}`}>- {item.area_name}, {item.city} | {item.launch_role} | {item.ideal_format}</li>
            ))}
          </ul>
        </article>

        <article className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.3s" }}>
          <p className="mono-kicker">Partner stack</p>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-zinc-700">
            {(intelligence?.partner_stack || []).slice(0, 5).map((item) => (
              <li key={`${item.category}-${item.search_area}`}>- {item.category} | {item.search_area}</li>
            ))}
          </ul>
        </article>

        <article className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.34s" }}>
          <p className="mono-kicker">Source report</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(intelligence?.source_urls || []).map((url) => (
              <a key={url} href={url} target="_blank" rel="noreferrer" className="studio-source-pill">
                {new URL(url).hostname.replace(/^www\./, "")}
              </a>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
