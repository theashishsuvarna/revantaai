"use client";

import Link from "next/link";

import { changeTracks } from "@/lib/changeTracks";

export default function HowWeChangePage() {
  return (
    <div className="page-stack">
      <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.05s" }}>
        <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="mono-kicker">How We Change</p>
            <h1 className="section-title">The execution system behind every REVANTA workspace</h1>
            <p className="mono-copy max-w-4xl">
              These are not generic consulting buckets. Each lane opens into a working module that explains how REVANTA
              converts a saved expansion brief into city selection, localization, property, partner, and rollout decisions.
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-5">
            <p className="mono-kicker">What a client actually gets</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                "Lead city and exact launch pocket",
                "Localized product and price logic",
                "Property, branding, and fit-out direction",
                "Progress, reporting, and scale controls",
              ].map((item) => (
                <div key={item} className="rounded-[1rem] border border-zinc-200 bg-zinc-50/70 px-4 py-3 text-sm font-semibold text-zinc-800">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-3d gap-3 md:grid-cols-2">
        {changeTracks.map((track, index) => (
          <article
            key={track.slug}
            className="mono-panel lift-card reveal flex flex-col p-5"
            style={{ animationDelay: `${0.1 + index * 0.05}s` }}
          >
            <p className="mono-kicker">Track {index + 1}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">{track.title}</h2>
            <p className="mono-copy text-sm">{track.summary}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              {track.outcomes.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-600"
                >
                  {item}
                </span>
              ))}
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {track.sections.map((section) => (
                <div key={section.title} className="rounded-[1.25rem] border border-zinc-200 bg-white p-4">
                  <p className="mono-kicker">{section.label}</p>
                  <h3 className="mt-2 text-lg font-semibold tracking-tight text-zinc-950">{section.title}</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-700">
                    {section.points.slice(0, 2).map((point) => (
                      <li key={point}>- {point}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">Open track detail</span>
              <Link href={`/how-we-change/${track.slug}`} className="btn-black">
                Open Module
              </Link>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
