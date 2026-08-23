import type { Metadata } from "next";
import Link from "next/link";

import { absoluteUrl } from "@/lib/seo";

const capabilities = [
  { number: "01", title: "Frame the market", copy: "Capture your company, category, objective, and constraints in a structured strategic brief." },
  { number: "02", title: "Pressure-test the move", copy: "Use guided intelligence to explore positioning, pricing, localization, and expansion trade-offs." },
  { number: "03", title: "Move with a system", copy: "Turn the strongest signals into a clear action plan, shared workspace, and progress view." }
];

const workspaceSignals = [["Market fit", "Strong"], ["Priority", "Pricing architecture"], ["Next move", "Validate city cohort"]];

export const metadata: Metadata = {
  title: { absolute: "REVANTA AI | Turn Expansion Into a Clearer Next Move" },
  description: "REVANTA AI is a strategic workspace for shaping market entry, localization, pricing, and rollout decisions.",
  alternates: { canonical: absoluteUrl("/") },
  openGraph: { title: "REVANTA AI | Turn Expansion Into a Clearer Next Move", description: "A strategic workspace for market entry, localization, pricing, and rollout decisions.", url: absoluteUrl("/"), siteName: "REVANTA AI", type: "website" },
  twitter: { card: "summary_large_image", title: "REVANTA AI | Turn Expansion Into a Clearer Next Move", description: "A strategic workspace for market entry, localization, pricing, and rollout decisions." }
};

export default function HomePage() {
  return (
    <div className="space-y-5 pb-5">
      <section className="relative overflow-hidden rounded-[2rem] border border-zinc-800 bg-zinc-950 px-6 py-12 text-white shadow-[0_30px_80px_rgba(0,0,0,0.18)] sm:px-10 sm:py-16 lg:px-14 lg:py-20">
        <div className="absolute inset-0 opacity-70 [background-image:linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] [background-size:42px_42px]" />
        <div className="absolute -right-20 top-0 h-72 w-72 rounded-full bg-zinc-700/30 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-40 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="relative grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
          <div className="max-w-3xl">
            <p className="mono-kicker text-zinc-400">Strategic intelligence for decisive growth</p>
            <h1 className="mt-5 max-w-3xl font-[family-name:var(--font-display)] text-5xl leading-[0.94] tracking-[-0.055em] text-white sm:text-6xl lg:text-7xl">Make the next market move make sense.</h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-zinc-300 sm:text-lg">REVANTA AI turns scattered business context into a focused workspace for expansion, localization, pricing, and rollout planning.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link href="/register" className="btn-black border-white bg-white text-zinc-950 hover:bg-zinc-200">Start your strategic brief <span aria-hidden="true" className="ml-2">→</span></Link><Link href="/login" className="btn-ghost border-white/25 bg-white/5 text-white hover:bg-white/10">Open workspace</Link></div>
          </div>
          <div className="rounded-[1.6rem] border border-white/15 bg-white/[0.07] p-4 backdrop-blur-sm sm:p-5"><div className="flex items-center justify-between border-b border-white/10 pb-4"><div><p className="mono-kicker text-zinc-400">Live workspace</p><p className="mt-1 text-sm font-semibold text-white">Expansion decision brief</p></div><span className="rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-zinc-200">In progress</span></div><div className="mt-4 rounded-2xl bg-white p-4 text-zinc-950"><p className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-500">Strategic question</p><p className="mt-2 text-lg font-semibold tracking-tight">Which city cohort should we validate before launch?</p><div className="mt-5 grid gap-2">{workspaceSignals.map(([label, value]) => <div key={label} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm"><span className="text-zinc-500">{label}</span><span className="font-semibold text-zinc-950">{value}</span></div>)}</div></div></div>
        </div>
      </section>
      <section id="how-it-works" className="mono-panel p-6 sm:p-8 lg:p-10"><div className="max-w-2xl"><p className="mono-kicker">One workspace, from brief to move</p><h2 className="section-title">Strategy becomes more useful when the context stays connected.</h2><p className="mono-copy">Every prompt, tool, and report carries the same business brief forward—so each recommendation has a reason to exist.</p></div><div className="mt-8 grid gap-3 md:grid-cols-3">{capabilities.map((capability) => <article key={capability.number} className="lift-card rounded-[1.4rem] border border-zinc-200 bg-zinc-50/80 p-5"><p className="mono-kicker">{capability.number}</p><h3 className="mt-5 text-xl font-semibold tracking-tight text-zinc-950">{capability.title}</h3><p className="mt-3 text-sm leading-6 text-zinc-600">{capability.copy}</p></article>)}</div></section>
      <section className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr]"><article className="mono-panel-dark mono-panel p-7 sm:p-9"><p className="mono-kicker">Built for the work between the slides</p><h2 className="section-title max-w-md">Less dashboard theatre. More confidence in the decision.</h2><p className="mono-copy max-w-md">REVANTA AI gives founders and strategy teams a clear place to think through a move before expensive execution begins.</p><Link href="/intake" className="btn-ghost mt-7 border-white/25 bg-white/5 text-white hover:bg-white/10">Explore the intake <span aria-hidden="true" className="ml-2">→</span></Link></article><article className="mono-panel p-7 sm:p-9"><p className="mono-kicker">Explore REVANTA AI</p><div className="mt-5 grid gap-3 sm:grid-cols-2"><Link href="/how-we-change" className="lift-card rounded-2xl border border-zinc-200 p-4"><p className="text-base font-semibold text-zinc-950">How we change</p><p className="mt-2 text-sm leading-6 text-zinc-600">See the strategic tracks that shape an expansion brief.</p></Link><Link href="/pricing" className="lift-card rounded-2xl border border-zinc-200 p-4"><p className="text-base font-semibold text-zinc-950">Pricing</p><p className="mt-2 text-sm leading-6 text-zinc-600">Choose the access layer that fits your next move.</p></Link><Link href="/clients" className="lift-card rounded-2xl border border-zinc-200 p-4 sm:col-span-2"><p className="text-base font-semibold text-zinc-950">For teams building what is next</p><p className="mt-2 text-sm leading-6 text-zinc-600">From a first market question to a shared operating view, REVANTA keeps the story and the strategy in one place.</p></Link></div></article></section>
      <footer className="flex flex-col gap-5 border-t border-zinc-300 px-1 pt-7 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-950">REVANTA AI</p><p className="mt-2 text-sm text-zinc-600">Strategic intelligence for the next move.</p></div><div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-zinc-600"><Link href="/login" className="hover:text-zinc-950">Login</Link><Link href="/register" className="hover:text-zinc-950">Register</Link><Link href="/pricing" className="hover:text-zinc-950">Pricing</Link></div></footer>
    </div>
  );
}
