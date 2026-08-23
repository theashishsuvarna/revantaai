"use client";

import Link from "next/link";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { SessionUser } from "@/lib/types";
import { useUserStore } from "@/store/userStore";

const loginValuePoints = [
  "Company context stays connected across workspace, chat, tools, progress, and reports.",
  "Follow-up questions remain anchored to the same business requirement.",
  "Subscriber tools open only when the workspace brief and access layer are aligned."
];

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = useUserStore((state) => state.token);
  const setUser = useUserStore((state) => state.setUser);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const returnTo = searchParams.get("returnTo") || "/workspace";

  useEffect(() => {
    if (!token) {
      return;
    }
    router.replace(returnTo);
  }, [returnTo, router, token]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password
        })
      });

      if (!response.ok) {
        const data = (await response.json()) as { message?: string };
        throw new Error(data.message || "Login failed.");
      }

      const sessionUser = (await response.json()) as SessionUser;
      setUser(sessionUser);
      router.push(returnTo);
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : "Credentials could not be verified.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid gap-3 pb-10 xl:grid-cols-[0.9fr_1.1fr]">
      <section className="mono-panel-dark mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.05s" }}>
        <p className="mono-kicker">REVANTA Access</p>
        <h1 className="section-title">Open the live workspace</h1>
        <p className="mono-copy max-w-xl">
          Login to reopen the saved company brief, continue the market conversation, and run tools on the exact business move already captured in the profile.
        </p>

        <div className="mt-8 grid gap-3">
          {loginValuePoints.map((point) => (
            <div key={point} className="rounded-[1.35rem] border border-white/10 bg-white/5 p-4 text-sm leading-6 text-zinc-200">
              {point}
            </div>
          ))}
        </div>
      </section>

      <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.1s" }}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="mono-kicker">Login</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">Continue with your account</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-600">
              Use the same email and password you registered with. REVANTA will reopen the company workspace attached to this account.
            </p>
          </div>
          <Link href="/register" className="btn-ghost">
            Create account
          </Link>
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block space-y-2">
            <span className="mono-kicker">Work email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="founder@company.com"
              className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-900"
              autoComplete="username"
              required
            />
          </label>

          <label className="block space-y-2">
            <span className="mono-kicker">Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-900"
              autoComplete="current-password"
              required
            />
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-black w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Signing in..." : "Open workspace"}
          </button>
        </form>

        {error ? <p className="mt-4 text-sm font-semibold text-red-600">{error}</p> : null}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[1.35rem] border border-zinc-200 bg-zinc-50/80 px-4 py-4 text-sm text-zinc-700">
          <span>New to REVANTA AI?</span>
          <Link href="/register" className="font-semibold text-zinc-950 underline underline-offset-4">
            Register and start with company + goal
          </Link>
        </div>
      </section>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mono-panel p-6 text-sm text-zinc-600">Loading login…</div>}>
      <LoginPageContent />
    </Suspense>
  );
}
