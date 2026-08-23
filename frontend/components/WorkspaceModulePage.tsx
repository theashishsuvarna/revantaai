"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { fetchCurrentSubscription } from "@/lib/account";
import { hasPlanAccess } from "@/lib/subscription";
import { Subscription } from "@/lib/types";
import { useUserStore } from "@/store/userStore";

type WorkspaceModulePageProps = {
  requiredPlan: "core" | "growth" | "setup";
  title: string;
  subtitle: string;
  bullets: string[];
  outputs: string[];
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

export function WorkspaceModulePage({ requiredPlan, title, subtitle, bullets, outputs }: WorkspaceModulePageProps) {
  const router = useRouter();
  const token = useUserStore((state) => state.token);

  const [subscription, setSubscription] = useState<Subscription | null | undefined>(undefined);

  useEffect(() => {
    if (token) return;
    router.replace(`/login?returnTo=${encodeURIComponent(`/workspace/${requiredPlan}`)}`);
  }, [token, router, requiredPlan]);

  useEffect(() => {
    let active = true;
    if (!token) return;

    (async () => {
      const current = await fetchCurrentSubscription(token);
      if (!active) return;
      setSubscription(current);
    })();

    return () => {
      active = false;
    };
  }, [token]);

  if (!token) return null;

  if (subscription === undefined) {
    return (
      <div className="page-stack">
        <section className="mono-panel p-6 sm:p-8">
          <p className="mono-kicker">Workspace Module</p>
          <h1 className="section-title">Loading subscription...</h1>
        </section>
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className="page-stack">
        <section className="mono-panel p-6 sm:p-8">
          <p className="mono-kicker">Subscription Required</p>
          <h1 className="section-title">No active plan found</h1>
          <p className="mono-copy">Activate a subscription to unlock module pages and strategic outputs.</p>
          <div className="action-row mt-4">
            <Link href="/pricing" className="btn-black">
              Choose Plan
            </Link>
            <Link href="/workspace" className="btn-ghost">
              Back to Workspace
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (!hasPlanAccess(subscription.plan_id, requiredPlan)) {
    return (
      <div className="page-stack">
        <section className="mono-panel p-6 sm:p-8">
          <p className="mono-kicker">Module Locked</p>
          <h1 className="section-title">{title} requires a higher plan</h1>
          <p className="mono-copy">
            Current plan: {subscription.plan_name}. Upgrade to unlock this module and its full execution deliverables.
          </p>
          <div className="action-row mt-4">
            <Link href="/pricing" className="btn-black">
              Upgrade Plan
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
        <p className="mono-kicker">{subscription.plan_name} Access</p>
        <h1 className="section-title">{title}</h1>
        <p className="mono-copy">{subtitle}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <article className="rounded-xl border border-zinc-200 bg-white p-3">
            <p className="mono-kicker">Company</p>
            <p className="mt-1 text-sm font-semibold text-zinc-900">{subscription.company_name}</p>
          </article>
          <article className="rounded-xl border border-zinc-200 bg-white p-3">
            <p className="mono-kicker">Plan</p>
            <p className="mt-1 text-sm font-semibold text-zinc-900">{subscription.plan_name}</p>
          </article>
          <article className="rounded-xl border border-zinc-200 bg-white p-3">
            <p className="mono-kicker">Valid Till</p>
            <p className="mt-1 text-sm font-semibold text-zinc-900">{formatDate(subscription.ends_at)}</p>
          </article>
        </div>
      </section>

      <section className="grid grid-3d gap-3 md:grid-cols-2">
        <article className="mono-panel lift-card reveal p-5" style={{ animationDelay: "0.12s" }}>
          <p className="mono-kicker">Strategy Focus</p>
          <ul className="mt-3 space-y-2 text-sm text-zinc-700">
            {bullets.map((bullet) => (
              <li key={bullet}>- {bullet}</li>
            ))}
          </ul>
        </article>

        <article className="mono-panel lift-card reveal p-5" style={{ animationDelay: "0.16s" }}>
          <p className="mono-kicker">Expected Outputs</p>
          <ul className="mt-3 space-y-2 text-sm text-zinc-700">
            {outputs.map((output) => (
              <li key={output}>- {output}</li>
            ))}
          </ul>
        </article>
      </section>

      <div className="action-row reveal" style={{ animationDelay: "0.2s" }}>
        <Link href="/workspace" className="btn-black">
          Back to Workspace
        </Link>
        <Link href="/profile" className="btn-ghost">
          Open Profile
        </Link>
      </div>
    </div>
  );
}
