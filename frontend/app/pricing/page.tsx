"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { fetchCurrentSubscription } from "@/lib/account";
import { planCatalog } from "@/lib/plans";
import { Subscription } from "@/lib/types";
import { useUserStore } from "@/store/userStore";

export default function PricingPage() {
  const router = useRouter();
  const token = useUserStore((state) => state.token);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const activeRequest = useRef<boolean>(true);

  useEffect(() => {
    activeRequest.current = true;
    if (token == null) {
      return;
    }

    void (async () => {
      const current = await fetchCurrentSubscription(token);
      if (activeRequest.current === false) {
        return;
      }
      setSubscription(current);
      if (current?.status === "active") {
        router.replace("/workspace");
      }
    })();

    return () => {
      activeRequest.current = false;
    };
  }, [token, router]);

  return (
    <div className="page-stack">
      <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.05s" }}>
        <p className="mono-kicker">Plans</p>
        <h1 className="section-title">Choose the access depth for your workspace</h1>
        <p className="mono-copy max-w-4xl">
          Non-subscribers can compare plans here. Activation, payment mode, and coupon handling are completed inside the
          profile page so the plan stays attached to the correct company.
        </p>
      </section>

      <section className="grid grid-3d gap-3 md:grid-cols-3">
        {planCatalog.map((plan, index) => (
          <article
            key={plan.id}
            className={`mono-panel lift-card reveal p-5 ${plan.id === "setup" ? "mono-panel-dark" : ""}`}
            style={{ animationDelay: `${0.1 + index * 0.05}s` }}
          >
            <p className="mono-kicker">{plan.name}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">₹{plan.monthlyAmount.toLocaleString("en-IN")} / month</p>
            <p className="mt-2 text-sm opacity-85">{plan.description}</p>
            <ul className="mt-4 space-y-2 text-sm opacity-95">
              {plan.points.map((point) => (
                <li key={point}>- {point}</li>
              ))}
            </ul>

            <Link
              href={token == null ? "/register" : "/profile"}
              className={plan.id === "setup" ? "btn-ghost mt-5" : "btn-black mt-5"}
            >
              {token == null ? "Create account" : "Continue in Profile"}
            </Link>
          </article>
        ))}
      </section>
    </div>
  );
}
