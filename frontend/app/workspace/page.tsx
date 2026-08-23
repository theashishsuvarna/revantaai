"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { fetchCurrentSubscription } from "@/lib/account";
import { buildWorkspaceBrief, companyGoal, fetchCurrentIntake } from "@/lib/intake";
import { studioTools } from "@/lib/studioTools";
import { Subscription, IntakeRecord } from "@/lib/types";
import { buildSmartWorkspaceCards, deriveBusinessLens, recommendedToolSlugs } from "@/lib/workspaceInsights";
import { useUserStore } from "@/store/userStore";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

const activeCards = [
  {
    title: "Studio",
    copy: "Ask follow-up questions about the active company and keep every answer tied to the saved business goal.",
    href: "/studio/chat"
  },
  {
    title: "Tools",
    copy: "Run pricing, micro-market, store, plot, localization, partner, and rollout tools on the same company context.",
    href: "/studio/tools"
  },
  {
    title: "Progress",
    copy: "Track current stage, execution readiness, city priority, and what should happen next.",
    href: "/progress"
  },
  {
    title: "Reports",
    copy: "Open company brief, products, micro-markets, partner stack, India-fit, and rollout outputs as structured review cards.",
    href: "/reports"
  }
];

const lockedCards = [
  {
    title: "Subscribe",
    copy: "Activate the company workspace in profile to unlock tools, reports, and ongoing execution views.",
    href: "/profile"
  },
  {
    title: "Chat Preview",
    copy: "You can still use the company chat, but reports and tools stay tied to subscriber access.",
    href: "/studio/chat"
  }
];

export default function WorkspacePage() {
  const router = useRouter();
  const token = useUserStore((state) => state.token);
  const name = useUserStore((state) => state.name) || "Client Team";
  const email = useUserStore((state) => state.email) || "-";

  const [subscription, setSubscription] = useState<Subscription | null | undefined>(undefined);
  const [intake, setIntake] = useState<IntakeRecord | null>(null);
  const activeRequest = useRef<boolean>(true);

  useEffect(() => {
    if (token != null) {
      return;
    }
    router.replace("/login?returnTo=%2Fworkspace");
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
      if (activeRequest.current === false) {
        return;
      }
      setSubscription(currentSubscription);
      setIntake(currentIntake);
    })();

    return () => {
      activeRequest.current = false;
    };
  }, [token]);

  const activeSubscription = !!subscription && subscription.status === "active";
  const workspaceBrief = useMemo(() => buildWorkspaceBrief(intake?.payload), [intake]);
  const smartCards = useMemo(() => buildSmartWorkspaceCards(intake?.payload), [intake]);
  const businessLens = useMemo(() => deriveBusinessLens(intake?.payload), [intake]);
  const topToolSlugs = useMemo(() => recommendedToolSlugs(intake?.payload, subscription?.plan_id), [intake, subscription]);
  const recommendedTools = useMemo(
    () => studioTools.filter((tool) => topToolSlugs.includes(tool.slug)),
    [topToolSlugs]
  );
  const currentCompany = intake?.payload.company_name || subscription?.company_name || "No company linked yet";
  const currentGoal = companyGoal(intake?.payload);

  if (token == null) {
    return null;
  }

  return (
    <div className="page-stack">
      <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.05s" }}>
        <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="mono-kicker">Workspace</p>
            <h1 className="section-title">{currentCompany}</h1>
            <p className="mono-copy max-w-4xl">
              {currentGoal || "Save the company goal in profile so the entire workspace stays aligned to the same market move."}
            </p>
            <div className="mt-5 action-row">
              <Link href="/studio/chat" className="btn-black">
                Open Studio
              </Link>
              <Link href="/studio/tools" className="btn-ghost">
                Open Tools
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
              ) : (
                <Link href="/profile" className="btn-ghost">
                  Activate Access
                </Link>
              )}
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-5">
            <p className="mono-kicker">Workspace state</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">User</p>
                <p className="mt-2 text-sm font-semibold text-zinc-900">{name}</p>
                <p className="text-sm text-zinc-600">{email}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">Access</p>
                <p className="mt-2 text-sm font-semibold text-zinc-900">
                  {subscription === undefined ? "Loading..." : activeSubscription ? subscription.plan_name : "No active subscription"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">Renewal</p>
                <p className="mt-2 text-sm font-semibold text-zinc-900">
                  {activeSubscription && subscription ? formatDate(subscription.ends_at) : "Activate in profile"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {workspaceBrief ? (
          <div className="mt-6 rounded-[1.5rem] border border-zinc-200 bg-zinc-50/80 p-4">
            <p className="mono-kicker">Active brief</p>
            <p className="mt-2 text-sm leading-6 text-zinc-700">{workspaceBrief}</p>
          </div>
        ) : null}

        {intake?.payload.company_intel_summary || intake?.payload.company_intel_products.length ? (
          <div className="mt-4 grid gap-3 md:grid-cols-[0.95fr_1.05fr]">
            <article className="rounded-[1.5rem] border border-zinc-200 bg-white p-4">
              <p className="mono-kicker">Company snapshot</p>
              <p className="mt-2 text-sm font-semibold text-zinc-900">
                {intake?.payload.company_intel_industry || intake?.payload.category || "Company context"}
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-700">
                {intake?.payload.company_intel_summary || "Save the company in profile to attach the verified company layer."}
              </p>
            </article>
            <article className="rounded-[1.5rem] border border-zinc-200 bg-white p-4">
              <p className="mono-kicker">Active market offer</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {(intake?.payload.company_intel_products.length ? intake.payload.company_intel_products : ["Products will appear after company verification"]).map((item) => (
                  <span key={item} className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700">
                    {item}
                  </span>
                ))}
              </div>
            </article>
          </div>
        ) : null}

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {smartCards.map((card, index) => (
            <article key={card.title} className="rounded-[1.5rem] border border-zinc-200 bg-white p-4">
              <p className="mono-kicker">{card.label}</p>
              <h3 className="mt-2 text-lg font-semibold tracking-tight text-zinc-950">{card.title}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-700">{card.copy}</p>
            </article>
          ))}
        </div>
      </section>

      {recommendedTools.length > 0 ? (
        <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.09s" }}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mono-kicker">Recommended Next</p>
              <h2 className="section-title">Best next tools for this company</h2>
              <p className="mono-copy max-w-4xl">
                REVANTA is reading the saved company, goal, format, and budget to surface the next decision layers instead of making you start from a blank dashboard.
              </p>
            </div>
            <div className="rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-600">
              {businessLens}
            </div>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {recommendedTools.map((tool) => (
              <article key={tool.slug} className="rounded-[1.5rem] border border-zinc-200 bg-white p-4">
                <p className="mono-kicker">Recommended now</p>
                <h3 className="mt-2 text-lg font-semibold tracking-tight text-zinc-950">{tool.title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-700">{tool.focus}</p>
                <div className="mt-4">
                  <Link href={`/studio/tools/${tool.slug}`} className="btn-black">
                    Open {tool.title}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section className="grid grid-3d gap-3 md:grid-cols-2 xl:grid-cols-4">
        {(activeSubscription ? activeCards : lockedCards).map((item, index) => (
          <article key={item.title} className="mono-panel lift-card reveal p-5" style={{ animationDelay: `${0.1 + index * 0.05}s` }}>
            <p className="mono-kicker">Workspace Page</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">{item.title}</h2>
            <p className="mono-copy text-sm">{item.copy}</p>
            <div className="mt-5">
              <Link href={item.href} className="btn-black">
                Open {item.title}
              </Link>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
