"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { fetchCurrentSubscription } from "@/lib/account";
import { buildWorkspaceBrief, companyGoal, fetchCurrentIntake } from "@/lib/intake";
import { studioTools, StudioTool } from "@/lib/studioTools";
import { hasPlanAccess } from "@/lib/subscription";
import { IntakeRecord, Subscription } from "@/lib/types";
import { deriveBusinessLens, recommendedToolSlugs, toolRelevanceNote } from "@/lib/workspaceInsights";
import { useUserStore } from "@/store/userStore";

function groupToolsByCategory(tools: StudioTool[]) {
  const order = [
    "Market Intelligence",
    "Commercial Strategy",
    "Expansion Planning",
    "Micro-Market Intelligence",
    "Brand Adaptation",
    "Competitive Intelligence",
    "Property Strategy",
    "Launch Operations",
    "Execution Planning"
  ];

  return order
    .map((category) => ({
      category,
      tools: tools.filter((tool) => tool.category === category)
    }))
    .filter((group) => group.tools.length > 0);
}

export default function StudioToolsPage() {
  const router = useRouter();
  const token = useUserStore((state) => state.token);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [intake, setIntake] = useState<IntakeRecord | null>(null);

  useEffect(() => {
    if (token) {
      return;
    }
    router.replace("/login?returnTo=%2Fstudio%2Ftools");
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
      setIntake(currentIntake);
    })();

    return () => {
      active = false;
    };
  }, [token]);

  const workspaceBrief = useMemo(() => buildWorkspaceBrief(intake?.payload), [intake]);
  const businessLens = useMemo(() => deriveBusinessLens(intake?.payload), [intake]);
  const recommendedSlugs = useMemo(() => recommendedToolSlugs(intake?.payload, subscription?.plan_id), [intake, subscription]);
  const company = intake?.payload.company_name || "No company saved yet";
  const goal = companyGoal(intake?.payload) || "Save the business requirement in profile to make every tool sharper.";
  const groupedTools = useMemo(() => groupToolsByCategory(studioTools), []);
  const activeSubscription = subscription?.status === "active";

  if (!token) {
    return null;
  }

  return (
    <div className="page-stack">
      <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.05s" }}>
        <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="mono-kicker">Decision stack</p>
            <h1 className="section-title">Run the right module for the exact market move</h1>
            <p className="mono-copy max-w-4xl">
              These are not generic tools. Every module reads the same company, requirement, origin, target market, budget, and format saved in profile, then generates the next decision layer on top of that context.
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-5">
            <p className="mono-kicker">Active business brief</p>
            <p className="mt-2 text-xl font-semibold tracking-tight text-zinc-950">{company}</p>
            <p className="mt-2 text-sm leading-6 text-zinc-700">{goal}</p>
            <div className="mt-4 rounded-[1rem] border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-600">
              {businessLens}
            </div>
            <div className="mt-4 action-row">
              <Link href="/profile" className="btn-black">
                Edit brief
              </Link>
              <Link href="/workspace" className="btn-ghost">
                Workspace
              </Link>
            </div>
          </div>
        </div>

        {workspaceBrief ? (
          <div className="mt-6 rounded-[1.5rem] border border-zinc-200 bg-zinc-50/80 p-4">
            <p className="mono-kicker">Context sent into tools</p>
            <p className="mt-2 text-sm leading-6 text-zinc-700">{workspaceBrief}</p>
          </div>
        ) : null}
      </section>

      {groupedTools.map((group, groupIndex) => (
        <section key={group.category} className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: `${0.08 + groupIndex * 0.03}s` }}>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mono-kicker">{group.category}</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">{group.category} modules</h2>
            </div>
            <div className="rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-600">
              {group.tools.length} module{group.tools.length > 1 ? "s" : ""}
            </div>
          </div>

          <div className="mt-5 grid gap-3 xl:grid-cols-2">
            {group.tools.map((tool) => {
              const unlocked = !!activeSubscription && hasPlanAccess(subscription?.plan_id, tool.requiredPlan);
              const recommended = recommendedSlugs.includes(tool.slug);
              const linkedTools = tool.linkedToolSlugs
                .map((slug) => studioTools.find((item) => item.slug === slug))
                .filter((item): item is StudioTool => !!item);

              return (
                <article key={tool.slug} className="lift-card rounded-[1.6rem] border border-zinc-200 bg-white p-5 shadow-[0_14px_35px_rgba(0,0,0,0.04)]">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="mono-kicker">{tool.heroLabel}</p>
                      <h3 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">{tool.title}</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${recommended ? "bg-zinc-950 text-white" : "border border-zinc-200 bg-zinc-50 text-zinc-500"}`}>
                        {recommended ? "Recommended" : tool.requiredPlan.toUpperCase()}
                      </span>
                      <span className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                        {tool.stage}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-zinc-700">{tool.description}</p>

                  <div className="mt-4 grid gap-3 md:grid-cols-[0.95fr_1.05fr]">
                    <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50/80 p-4">
                      <p className="mono-kicker">What this module decides</p>
                      <p className="mt-2 text-sm leading-6 text-zinc-700">{tool.focus}</p>
                    </div>
                    <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50/80 p-4">
                      <p className="mono-kicker">What you get back</p>
                      <p className="mt-2 text-sm leading-6 text-zinc-700">{tool.outcome}</p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 md:grid-cols-[0.9fr_1.1fr]">
                    <div className="rounded-[1.25rem] border border-zinc-200 bg-white p-4">
                      <p className="mono-kicker">Deliverables</p>
                      <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-700">
                        {tool.deliverables.map((item) => (
                          <li key={item}>- {item}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-[1.25rem] border border-zinc-200 bg-white p-4">
                      <p className="mono-kicker">Why now</p>
                      <p className="mt-2 text-sm leading-6 text-zinc-700">{toolRelevanceNote(tool.slug, intake?.payload)}</p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-[1.25rem] border border-zinc-200 bg-white p-4">
                    <p className="mono-kicker">Connected modules</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {linkedTools.map((linkedTool) => (
                        <Link
                          key={`${tool.slug}-${linkedTool.slug}`}
                          href={`/studio/tools/${linkedTool.slug}`}
                          className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-700 transition hover:border-zinc-900 hover:bg-zinc-900 hover:text-white"
                        >
                          {linkedTool.title}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3">
                    <span className={`text-xs font-semibold uppercase tracking-[0.18em] ${unlocked ? "text-zinc-600" : "text-zinc-400"}`}>
                      {unlocked ? "Ready to run" : activeSubscription ? `${tool.requiredPlan.toUpperCase()} access needed` : "Activate subscriber access"}
                    </span>
                    {unlocked && intake?.payload.company_name ? (
                      <Link href={`/studio/tools/${tool.slug}`} className="btn-black">
                        Open module
                      </Link>
                    ) : (
                      <Link href="/profile" className="btn-ghost">
                        {activeSubscription ? `Need ${tool.requiredPlan.toUpperCase()}` : "Unlock in profile"}
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
