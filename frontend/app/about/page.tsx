import type { Metadata } from "next";
import Link from "next/link";

import { absoluteUrl } from "@/lib/seo";

const team = [
  {
    initials: "AS",
    name: "Ashish Suvarna",
    focus: "Product & strategy",
    copy: "Shapes the product direction, strategic systems, and clear decision flows that make REVANTA AI useful from the first brief onward."
  },
  {
    initials: "PS",
    name: "Pranav Sawant",
    focus: "Research & intelligence",
    copy: "Brings structure to the market signals, business context, and research lens that support better expansion questions."
  },
  {
    initials: "RK",
    name: "Ritesh Kadam",
    focus: "Growth & operations",
    copy: "Focuses on turning strategic thinking into practical momentum for teams navigating their next business move."
  }
];

export const metadata: Metadata = {
  title: "About",
  description: "Meet the team building REVANTA AI, a strategic intelligence workspace for decisive growth.",
  alternates: { canonical: absoluteUrl("/about") }
};

export default function AboutPage() {
  return (
    <div className="space-y-5 pb-5">
      <section className="relative overflow-hidden rounded-[2rem] border border-zinc-800 bg-zinc-950 px-6 py-12 text-white shadow-[0_30px_80px_rgba(0,0,0,0.16)] sm:px-10 sm:py-16 lg:px-14">
        <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:42px_42px]" />
        <div className="relative max-w-3xl">
          <p className="mono-kicker text-zinc-400">About REVANTA AI</p>
          <h1 className="mt-5 font-[family-name:var(--font-display)] text-5xl leading-[0.95] tracking-[-0.055em] sm:text-6xl">Strategic clarity is a team sport.</h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-zinc-300 sm:text-lg">REVANTA AI is built for the moments when a business has to turn a large, uncertain opportunity into a clear next move.</p>
        </div>
      </section>

      <section className="mono-panel p-6 sm:p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-end">
          <div>
            <p className="mono-kicker">What we are building</p>
            <h2 className="section-title">A calmer way to move from business context to action.</h2>
          </div>
          <p className="mono-copy m-0">The REVANTA AI workspace keeps company context, strategic questions, decision tools, and next actions in one connected system—so teams can do more than collect information. They can decide what to do with it.</p>
        </div>
      </section>

      <section>
        <div className="mb-4 px-1"><p className="mono-kicker">The team</p><h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">The people behind the workspace.</h2></div>
        <div className="grid gap-4 md:grid-cols-3">
          {team.map((member) => (
            <article key={member.name} className="mono-panel lift-card p-6">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-zinc-950 text-sm font-bold tracking-[0.12em] text-white">{member.initials}</div>
              <p className="mono-kicker mt-7">{member.focus}</p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">{member.name}</h3>
              <p className="mt-4 text-sm leading-6 text-zinc-600">{member.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mono-panel-dark mono-panel flex flex-col gap-6 p-7 sm:p-9 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl"><p className="mono-kicker">Start with the move</p><h2 className="section-title">Bring the question. We’ll help structure the next step.</h2></div>
        <Link href="/register" className="btn-ghost shrink-0 border-white/25 bg-white/5 text-white hover:bg-white/10">Start your strategic brief <span aria-hidden="true" className="ml-2">→</span></Link>
      </section>
    </div>
  );
}
