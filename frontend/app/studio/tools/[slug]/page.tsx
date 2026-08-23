"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { fetchCurrentSubscription } from "@/lib/account";
import { buildWorkspaceBrief, companyGoal, fetchCurrentIntake } from "@/lib/intake";
import { runWorkspaceTool } from "@/lib/intelligence";
import { getStudioTool, studioTools } from "@/lib/studioTools";
import { hasPlanAccess } from "@/lib/subscription";
import { IntakeRecord, StrategyToolResponse, Subscription } from "@/lib/types";
import { useUserStore } from "@/store/userStore";

type ToolSurface = {
  heading: string;
  summaryLabel: string;
  insightTitle: string;
  actionTitle: string;
  cityTitle: string;
  areaTitle: string;
  partnerTitle: string;
  partnerNote: string;
};

function toolSurface(slug: string, focusCity?: string | null): ToolSurface {
  const cityLabel = focusCity || "Lead city";
  const map: Record<string, ToolSurface> = {
    "market-sizing": {
      heading: "Demand and market conviction",
      summaryLabel: "Demand decision",
      insightTitle: "Why this market wins first",
      actionTitle: "What to validate next",
      cityTitle: "City sequence",
      areaTitle: `${cityLabel} demand pockets`,
      partnerTitle: "Support network",
      partnerNote: "Use the support network only after the lead city and product fit are locked."
    },
    "pricing-ladder": {
      heading: "India pricing structure",
      summaryLabel: "Pricing call",
      insightTitle: "Pricing logic",
      actionTitle: "Commercial moves",
      cityTitle: "Benchmark cities",
      areaTitle: `${cityLabel} reference pockets`,
      partnerTitle: "Commercial support",
      partnerNote: "Use these links only if pricing work needs local retail inputs, fabrication, or benchmarking support."
    },
    "location-planner": {
      heading: "City sequencing and rollout order",
      summaryLabel: "Location call",
      insightTitle: "Why this sequence works",
      actionTitle: "How to move after city selection",
      cityTitle: "Recommended city order",
      areaTitle: `${cityLabel} launch pockets`,
      partnerTitle: "Area support network",
      partnerNote: "These links help you build the local operating stack once the lead city is confirmed."
    },
    "store-locator": {
      heading: "Exact store placement",
      summaryLabel: "Store opening call",
      insightTitle: "Why this store pocket works",
      actionTitle: "Store-opening actions",
      cityTitle: "Store cities",
      areaTitle: `${cityLabel} first-store areas`,
      partnerTitle: "Store opening network",
      partnerNote: "Use these links to shortlist brokers, branding teams, interiors, and local launch vendors around the exact store zone."
    },
    "plot-viewer": {
      heading: "Property and plot screening",
      summaryLabel: "Property call",
      insightTitle: "Why this city suits large-format entry",
      actionTitle: "Property validation steps",
      cityTitle: "Property cities",
      areaTitle: `${cityLabel} site inspection pockets`,
      partnerTitle: "Property network",
      partnerNote: "Use these links to open the local broker, interiors, fit-out, and build network around the shortlisted site pocket."
    },
    "partner-network": {
      heading: "Local execution stack",
      summaryLabel: "Partner call",
      insightTitle: "What the local network should look like",
      actionTitle: "How to assemble the stack",
      cityTitle: "Execution city",
      areaTitle: `${cityLabel} operating pocket`,
      partnerTitle: "Search-ready launch network",
      partnerNote: "These links are designed to be opened directly and used for real local vendor discovery."
    },
    "localization-check": {
      heading: "India adaptation layer",
      summaryLabel: "Localization call",
      insightTitle: "What should change first",
      actionTitle: "Brand adaptation steps",
      cityTitle: "Best test market",
      areaTitle: `${cityLabel} learning pockets`,
      partnerTitle: "Adaptation support",
      partnerNote: "Use these links when adaptation work needs local packaging, signage, retail, or branding execution."
    },
    "competitor-radar": {
      heading: "Competitive pressure test",
      summaryLabel: "Positioning call",
      insightTitle: "What the pressure map is saying",
      actionTitle: "Response moves",
      cityTitle: "Pressure cities",
      areaTitle: `${cityLabel} competitive pockets`,
      partnerTitle: "Field validation network",
      partnerNote: "Use these links if the team needs market-walk validation, local branding support, or store environment checks."
    },
    "rollout-simulator": {
      heading: "Execution path and phase order",
      summaryLabel: "Rollout call",
      insightTitle: "Why the phases are sequenced this way",
      actionTitle: "Rollout moves",
      cityTitle: "Phase order",
      areaTitle: `${cityLabel} first-phase pockets`,
      partnerTitle: "Rollout support network",
      partnerNote: "These links help turn the first phase into an executable launch stack on the ground."
    }
  };

  return map[slug] || map["market-sizing"];
}

function topCardsForTool(
  slug: string,
  result: StrategyToolResponse,
  topCity: StrategyToolResponse["recommended_cities"][number] | null,
  leadArea: StrategyToolResponse["micro_markets"][number] | null
): { label: string; value: string }[] {
  if (slug === "pricing-ladder") {
    return [
      { label: "Business Type", value: result.business_type },
      { label: "Benchmark city", value: result.focus_city || (topCity ? `${topCity.city}, ${topCity.state}` : "No city yet") },
      { label: "Hero offer", value: result.product_focus[0] || "No hero offer yet" }
    ];
  }

  if (slug === "partner-network") {
    return [
      { label: "Business Type", value: result.business_type },
      { label: "Search city", value: result.focus_city || (topCity ? `${topCity.city}, ${topCity.state}` : "No city yet") },
      { label: "Anchor area", value: leadArea ? leadArea.area_name : "No area yet" }
    ];
  }

  if (slug === "plot-viewer") {
    return [
      { label: "Business Type", value: result.business_type },
      { label: "Plot city", value: result.focus_city || (topCity ? `${topCity.city}, ${topCity.state}` : "No city yet") },
      { label: "Site pocket", value: leadArea ? leadArea.area_name : "No site pocket yet" }
    ];
  }

  return [
    { label: "Business Type", value: result.business_type },
    { label: "Lead city", value: result.focus_city || (topCity ? `${topCity.city}, ${topCity.state}` : "No city yet") },
    { label: "Lead area", value: leadArea ? leadArea.area_name : `${topCity?.fit_score ?? "-"}/100 fit` }
  ];
}

function numbered(items: string[]): string[] {
  return items.map((item, index) => `${index + 1}. ${item}`);
}

export default function ToolDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const token = useUserStore((state) => state.token);
  const tool = getStudioTool(params.slug);
  const autorunRef = useRef(false);

  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [intake, setIntake] = useState<IntakeRecord | null>(null);
  const [result, setResult] = useState<StrategyToolResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (token != null) {
      return;
    }
    router.replace(`/login?returnTo=${encodeURIComponent(`/studio/tools/${params.slug}`)}`);
  }, [token, router, params.slug]);

  useEffect(() => {
    let active = true;
    if (token == null) {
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
      setIntake(currentIntake);
    })();

    return () => {
      active = false;
    };
  }, [token]);

  const workspaceBrief = useMemo(() => buildWorkspaceBrief(intake?.payload), [intake]);
  const hasAccess = subscription?.status === "active";
  const hasPlanLevel = hasPlanAccess(subscription?.plan_id, tool?.requiredPlan || "core");
  const topCity = useMemo(() => result?.recommended_cities[0] || null, [result]);
  const leadArea = useMemo(() => result?.micro_markets[0] || null, [result]);
  const topCards = useMemo(() => (tool && result ? topCardsForTool(tool.slug, result, topCity, leadArea) : []), [leadArea, result, tool, topCity]);
  const surface = useMemo(() => toolSurface(tool?.slug || "market-sizing", result?.focus_city), [result?.focus_city, tool]);
  const linkedTools = useMemo(
    () => (tool ? tool.linkedToolSlugs.map((slug) => studioTools.find((item) => item.slug === slug)).filter((item): item is NonNullable<typeof item> => !!item) : []),
    [tool]
  );

  const runTool = useCallback(async () => {
    if (tool == null || token == null || hasAccess !== true || hasPlanLevel !== true || isLoading) {
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await runWorkspaceTool(token, tool.slug);
      setResult(response);
    } catch {
      setError("The tool could not reach the intelligence backend right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [hasAccess, hasPlanLevel, isLoading, token, tool]);

  useEffect(() => {
    if (tool == null || hasAccess !== true || hasPlanLevel !== true || autorunRef.current) {
      return;
    }

    autorunRef.current = true;
    void runTool();
  }, [hasAccess, hasPlanLevel, runTool, tool]);

  if (token == null) {
    return null;
  }

  if (tool == null) {
    return (
      <div className="page-stack">
        <section className="mono-panel p-6 sm:p-8">
          <p className="mono-kicker">Tool</p>
          <h1 className="section-title">Tool not found</h1>
          <p className="mono-copy">Choose a valid REVANTA strategy tool from the tools dashboard.</p>
          <div className="action-row mt-4">
            <Link href="/studio/tools" className="btn-black">
              Back to tools
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (intake?.payload.company_name == null || intake.payload.company_name.trim() === "") {
    return (
      <div className="page-stack">
        <section className="mono-panel p-6 sm:p-8">
          <p className="mono-kicker">Company context required</p>
          <h1 className="section-title">Save the company in profile first</h1>
          <p className="mono-copy">This module reads the company, requirement, origin, target market, budget, format, and property context from your profile.</p>
          <div className="action-row mt-4">
            <Link href="/profile" className="btn-black">
              Open profile
            </Link>
            <Link href="/studio/tools" className="btn-ghost">
              Back to tools
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (hasAccess !== true) {
    return (
      <div className="page-stack">
        <section className="mono-panel p-6 sm:p-8">
          <p className="mono-kicker">Subscriber access</p>
          <h1 className="section-title">Activate the workspace to run {tool.title}</h1>
          <p className="mono-copy">This module opens after subscriber access because every decision is tied to the saved business brief.</p>
          <div className="action-row mt-4">
            <Link href="/profile" className="btn-black">
              Activate in profile
            </Link>
            <Link href="/studio/tools" className="btn-ghost">
              Back to tools
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (hasPlanLevel !== true) {
    return (
      <div className="page-stack">
        <section className="mono-panel p-6 sm:p-8">
          <p className="mono-kicker">Plan access</p>
          <h1 className="section-title">{tool.title} needs {tool.requiredPlan.toUpperCase()}</h1>
          <p className="mono-copy">Your workspace is active, but this module opens only on the {tool.requiredPlan} tier and above.</p>
          <div className="action-row mt-4">
            <Link href="/profile" className="btn-black">
              Upgrade in profile
            </Link>
            <Link href="/studio/tools" className="btn-ghost">
              Back to tools
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.05s" }}>
        <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="mono-kicker">{tool.category} · {tool.requiredPlan.toUpperCase()}</p>
            <h1 className="section-title">{tool.title}</h1>
            <p className="mono-copy max-w-4xl">{tool.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
                {tool.stage}
              </span>
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
                {tool.focus}
              </span>
            </div>
          </div>
          <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-5">
            <p className="mono-kicker">Company in use</p>
            <p className="mt-2 text-xl font-semibold tracking-tight text-zinc-950">{intake.payload.company_name}</p>
            <p className="mt-2 text-sm leading-6 text-zinc-700">{companyGoal(intake.payload)}</p>
            <div className="mt-4 action-row">
              <button
                type="button"
                onClick={() => void runTool()}
                className="btn-black disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isLoading}
              >
                {isLoading ? "Refreshing..." : "Refresh output"}
              </button>
              <Link href="/profile" className="btn-ghost">
                Edit brief
              </Link>
            </div>
          </div>
        </div>

        {workspaceBrief ? (
          <div className="mt-6 rounded-[1.5rem] border border-zinc-200 bg-zinc-50/80 p-4">
            <p className="mono-kicker">Context sent to the engine</p>
            <p className="mt-2 text-sm leading-6 text-zinc-700">{workspaceBrief}</p>
          </div>
        ) : null}

        {error ? <p className="mt-4 text-sm font-semibold text-red-600">{error}</p> : null}
      </section>

      {result ? (
        <>
          <section className="grid grid-3d gap-3 md:grid-cols-3">
            {topCards.map((card, index) => (
              <article key={card.label} className="mono-panel lift-card reveal p-5" style={{ animationDelay: `${0.1 + index * 0.04}s` }}>
                <p className="mono-kicker">{card.label}</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">{card.value}</p>
              </article>
            ))}
          </section>

          <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.18s" }}>
            <p className="mono-kicker">{surface.summaryLabel}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">{result.title}</h2>
            <p className="mono-copy max-w-4xl">{result.summary}</p>
            {result.decision ? (
              <div className="mt-5 rounded-[1.35rem] border border-zinc-200 bg-white p-4">
                <p className="mono-kicker">Direct decision</p>
                <p className="mt-2 text-sm leading-7 text-zinc-800">{result.decision}</p>
              </div>
            ) : null}
          </section>

          <section className="grid grid-3d gap-3 xl:grid-cols-[0.95fr_1.05fr]">
            <article className="mono-panel lift-card reveal p-5" style={{ animationDelay: "0.22s" }}>
              <p className="mono-kicker">{surface.insightTitle}</p>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-700">
                {result.insights.map((item) => (
                  <li key={item}>- {item}</li>
                ))}
              </ul>
            </article>

            <article className="mono-panel lift-card reveal p-5" style={{ animationDelay: "0.24s" }}>
              <p className="mono-kicker">{surface.actionTitle}</p>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-700">
                {numbered(result.actions).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          </section>

          {(result.watchouts.length > 0 || result.next_moves.length > 0) ? (
            <section className="grid grid-3d gap-3 xl:grid-cols-[0.95fr_1.05fr]">
              {result.watchouts.length > 0 ? (
                <article className="mono-panel lift-card reveal p-5" style={{ animationDelay: "0.26s" }}>
                  <p className="mono-kicker">Execution watchouts</p>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-700">
                    {result.watchouts.map((item) => (
                      <li key={item}>- {item}</li>
                    ))}
                  </ul>
                </article>
              ) : null}
              {result.next_moves.length > 0 ? (
                <article className="mono-panel lift-card reveal p-5" style={{ animationDelay: "0.28s" }}>
                  <p className="mono-kicker">Best next moves</p>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-700">
                    {numbered(result.next_moves).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              ) : null}
            </section>
          ) : null}

          {result.recommended_cities.length > 0 ? (
            <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.3s" }}>
              <p className="mono-kicker">{surface.cityTitle}</p>
              <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                {result.recommended_cities.slice(0, 4).map((city) => (
                  <article key={`${city.city}-${city.state}`} className="rounded-[1.5rem] border border-zinc-200 bg-white p-4">
                    <p className="mono-kicker">{city.launch_role}</p>
                    <h3 className="mt-2 text-xl font-semibold tracking-tight text-zinc-950">{city.city}</h3>
                    <p className="mt-1 text-sm text-zinc-500">{city.state}</p>
                    <p className="mt-3 text-sm leading-6 text-zinc-700"><strong>Signal:</strong> {city.consumer_signal}</p>
                    <p className="mt-2 text-sm leading-6 text-zinc-700"><strong>Advisory:</strong> {city.advisory_note}</p>
                    {city.format_bias.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {city.format_bias.slice(0, 3).map((item) => (
                          <span key={`${city.city}-${item}`} className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-600">
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {result.product_focus.length > 0 ? (
            <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.32s" }}>
              <p className="mono-kicker">Product or offer focus</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {result.product_focus.map((item) => (
                  <span key={item} className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700">
                    {item}
                  </span>
                ))}
              </div>
            </section>
          ) : null}

          {result.micro_markets.length > 0 ? (
            <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.34s" }}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <p className="mono-kicker">Exact areas</p>
                  <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">{surface.areaTitle}</h2>
                </div>
                <div className="max-w-md text-right">
                  <p className="text-sm font-semibold text-zinc-500">{result.locality_transparency_label}</p>
                  <p className="mt-1 text-xs leading-5 text-zinc-500">{result.locality_transparency_note}</p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                {result.micro_markets.map((item) => (
                  <article key={`${item.city}-${item.area_name}`} className="rounded-[1.5rem] border border-zinc-200 bg-white p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="mono-kicker">{item.launch_role}</p>
                      <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                        {item.locality_mode === "verified" ? "Verified" : "Inferred"}
                      </span>
                    </div>
                    <h3 className="mt-2 text-xl font-semibold tracking-tight text-zinc-950">{item.area_name}</h3>
                    <p className="mt-1 text-sm text-zinc-500">{item.city}, {item.state}</p>
                    <p className="mt-4 text-sm leading-6 text-zinc-700"><strong>Why here:</strong> {item.fit_reason}</p>
                    <p className="mt-2 text-sm leading-6 text-zinc-700"><strong>Best format:</strong> {item.ideal_format}</p>
                    <p className="mt-2 text-sm leading-6 text-zinc-700"><strong>Peak timing:</strong> {item.daypart}</p>
                    <p className="mt-2 text-sm leading-6 text-zinc-700"><strong>Best for:</strong> {item.ideal_for}</p>
                    <p className="mt-2 text-xs leading-5 text-zinc-500">{item.locality_note}</p>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {result.partner_stack.length > 0 ? (
            <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.36s" }}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <p className="mono-kicker">Local network</p>
                  <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">{surface.partnerTitle}</h2>
                </div>
                <p className="max-w-lg text-sm font-semibold leading-6 text-zinc-500">{surface.partnerNote}</p>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {result.partner_stack.map((item) => (
                  <article key={`${item.category}-${item.search_area}`} className="rounded-[1.5rem] border border-zinc-200 bg-white p-4">
                    <p className="mono-kicker">{item.search_area}</p>
                    <h3 className="mt-2 text-xl font-semibold tracking-tight text-zinc-950">{item.category}</h3>
                    <p className="mt-3 text-sm leading-6 text-zinc-700">{item.rationale}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <a href={item.primary_url} target="_blank" rel="noreferrer" className="btn-black">
                        Maps search
                      </a>
                      <a href={item.secondary_url} target="_blank" rel="noreferrer" className="btn-ghost">
                        Web search
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {linkedTools.length > 0 ? (
            <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.38s" }}>
              <p className="mono-kicker">Connected modules</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">What to run next after this decision</h2>
              <div className="mt-5 grid gap-3 md:grid-cols-3">
                {linkedTools.map((linkedTool) => (
                  <article key={linkedTool.slug} className="rounded-[1.5rem] border border-zinc-200 bg-white p-4">
                    <p className="mono-kicker">{linkedTool.category}</p>
                    <h3 className="mt-2 text-xl font-semibold tracking-tight text-zinc-950">{linkedTool.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-zinc-700">{linkedTool.outcome}</p>
                    <div className="mt-4">
                      <Link href={`/studio/tools/${linkedTool.slug}`} className="btn-black">
                        Open {linkedTool.title}
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null}
        </>
      ) : (
        <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.18s" }}>
          <p className="mono-kicker">Running module</p>
          <h2 className="section-title">REVANTA is building the decision layer</h2>
          <p className="mono-copy">The output will appear here as soon as the company context and India-fit engine respond.</p>
        </section>
      )}
    </div>
  );
}
