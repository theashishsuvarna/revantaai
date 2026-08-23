"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { getChangeTrack } from "@/lib/changeTracks";

export default function ChangeTrackDetailPage() {
  const params = useParams<{ slug: string }>();
  const track = getChangeTrack(params.slug);

  if (!track) {
    return (
      <div className="page-stack">
        <section className="mono-panel p-6 sm:p-8">
          <p className="mono-kicker">Module</p>
          <h1 className="section-title">Track not found</h1>
          <p className="mono-copy">Open a valid REVANTA transformation module from the main How We Change page.</p>
          <div className="action-row mt-4">
            <Link href="/how-we-change" className="btn-black">
              Back to How We Change
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.05s" }}>
        <p className="mono-kicker">How We Change Module</p>
        <h1 className="section-title">{track.title}</h1>
        <p className="mono-copy max-w-4xl">{track.summary}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {track.outcomes.map((item) => (
            <span
              key={item}
              className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-600"
            >
              {item}
            </span>
          ))}
        </div>
      </section>

      <section className="grid grid-3d gap-3 xl:grid-cols-3">
        {track.sections.map((section, index) => (
          <article key={section.title} className="mono-panel lift-card reveal p-5" style={{ animationDelay: `${0.1 + index * 0.04}s` }}>
            <p className="mono-kicker">{section.label}</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">{section.title}</h2>
            <ul className="mt-4 space-y-2 text-sm leading-6 text-zinc-700">
              {section.points.map((point) => (
                <li key={point}>- {point}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.24s" }}>
        <div className="grid gap-3 md:grid-cols-3">
          <Link href="/workspace" className="rounded-[1.25rem] border border-zinc-200 bg-white p-4 transition hover:border-zinc-900">
            <p className="mono-kicker">Connected page</p>
            <p className="mt-2 text-lg font-semibold text-zinc-950">Workspace</p>
            <p className="mt-2 text-sm leading-6 text-zinc-700">Use the active company brief that drives this module.</p>
          </Link>
          <Link href="/studio/tools" className="rounded-[1.25rem] border border-zinc-200 bg-white p-4 transition hover:border-zinc-900">
            <p className="mono-kicker">Connected page</p>
            <p className="mt-2 text-lg font-semibold text-zinc-950">Tools</p>
            <p className="mt-2 text-sm leading-6 text-zinc-700">Open the exact tool layer that converts this module into an execution output.</p>
          </Link>
          <Link href="/reports" className="rounded-[1.25rem] border border-zinc-200 bg-white p-4 transition hover:border-zinc-900">
            <p className="mono-kicker">Connected page</p>
            <p className="mt-2 text-lg font-semibold text-zinc-950">Reports</p>
            <p className="mt-2 text-sm leading-6 text-zinc-700">Review the structured company output produced from this module stack.</p>
          </Link>
        </div>
      </section>
    </div>
  );
}
