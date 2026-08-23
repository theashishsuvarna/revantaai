import Link from "next/link";

export default async function ClientsPage() {
  return (
    <div className="page-stack">
      <section className="mono-panel reveal p-6 sm:p-8" style={{ animationDelay: "0.05s" }}>
        <p className="mono-kicker">Client Proof</p>
        <h1 className="section-title">Confidential category intelligence framework</h1>
        <p className="mono-copy max-w-4xl">
          REVANTA does not publicly display named-client or named-brand work. This section shows the category and
          analysis structure used inside confidential engagements.
        </p>
      </section>

      <section className="grid grid-3d gap-3 md:grid-cols-2 xl:grid-cols-3">
        {[
          {
            sector: "Automotive",
            title: "Premium mobility expansion",
            detail: "Dealer model, EV readiness, pricing control, and metro-first rollout structure."
          },
          {
            sector: "Fashion",
            title: "Assortment and mall strategy",
            detail: "Climate-adjusted product mix, premium ladder control, and city-cluster launch sequencing."
          },
          {
            sector: "QSR",
            title: "Delivery + dine-in network design",
            detail: "Menu localization, catchment economics, and format-specific throughput planning."
          },
          {
            sector: "Cafe",
            title: "Repeat-visit retail planning",
            detail: "Daypart optimization, beverage attach logic, and premium high-footfall site selection."
          },
          {
            sector: "Sportswear",
            title: "Performance-to-lifestyle market entry",
            detail: "Hero SKU architecture, D2C-to-offline coordination, and premium assortment discipline."
          },
          {
            sector: "Home Retail",
            title: "Large-format omnichannel setup",
            detail: "Room-based merchandising, fulfillment logic, and service-layer integration."
          }
        ].map((item, idx) => (
          <article
            key={item.title}
            className="mono-panel lift-card reveal p-5"
            style={{ animationDelay: `${0.11 + idx * 0.04}s` }}
          >
            <p className="mono-kicker">{item.sector}</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">{item.title}</h2>
            <p className="mono-copy text-sm">{item.detail}</p>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
              Public case names withheld
            </p>
          </article>
        ))}
      </section>

      <div className="action-row reveal" style={{ animationDelay: "0.3s" }}>
        <Link href="/login?returnTo=%2Fworkspace" className="btn-black">
          Login for full client dashboards
        </Link>
      </div>
    </div>
  );
}
