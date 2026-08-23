"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useUserStore } from "@/store/userStore";

const fields = [
  { name: "Company Name", note: "Legal entity and operating brand." },
  { name: "Industry Type", note: "Fashion, QSR, FMCG, D2C, service, etc." },
  { name: "Origin Region", note: "Current operating geography and maturity." },
  { name: "Target Region", note: "Country, state, and city priorities." },
  { name: "Monthly Expansion Budget (INR)", note: "Used for rollout cadence and format choice." },
  { name: "Preferred Model", note: "Mall / high-street / kiosk / hybrid mix." },
  { name: "Property / Rental Availability", note: "Owned plot, lease flexibility, and constraints." },
  { name: "Execution Constraints", note: "Competition pressure, compliance, staffing, timeline." }
];

export default function IntakePage() {
  const router = useRouter();
  const token = useUserStore((state) => state.token);

  useEffect(() => {
    if (!token) return;
    router.replace("/workspace");
  }, [token, router]);

  if (token) return null;

  return (
    <div className="page-stack">
      <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.05s" }}>
        <p className="mono-kicker">Intake Blueprint</p>
        <h1 className="section-title">Minimum input, maximum strategic output</h1>
        <p className="mono-copy max-w-4xl">
          Fill one structured intake once. REVANTA maps your expansion direction, module outputs, and execution
          priorities against your budget and category behavior.
        </p>
      </section>

      <section className="grid grid-3d gap-3 md:grid-cols-2">
        {fields.map((field, idx) => (
          <article
            key={field.name}
            className="mono-panel lift-card reveal p-4"
            style={{ animationDelay: `${0.11 + idx * 0.03}s` }}
          >
            <p className="text-sm font-semibold tracking-tight">{field.name}</p>
            <p className="mt-1 text-xs text-zinc-600">{field.note}</p>
          </article>
        ))}
      </section>

      <div className="action-row reveal" style={{ animationDelay: "0.32s" }}>
        <Link href="/login?returnTo=%2Fworkspace" className="btn-black">
          Login to continue intake
        </Link>
        <Link href="/pricing" className="btn-ghost">
          Choose subscription first
        </Link>
      </div>
    </div>
  );
}
