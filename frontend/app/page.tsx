import type { Metadata } from "next";
import Link from "next/link";

import { absoluteUrl } from "@/lib/seo";

type PreviewVariant = "workspace" | "studio" | "reports";

type FeaturedProject = {
  eyebrow: string;
  title: string;
  description: string;
  outcome: string;
  tags: string[];
  variant: PreviewVariant;
};

const sectionLinks = [
  { label: "Work", href: "#work" },
  { label: "Playground", href: "#playground" },
  { label: "Visuals", href: "#visuals" },
  { label: "About", href: "#about" }
];

const heroHighlights = [
  {
    label: "Primary Focus",
    value: "AI product systems",
    copy: "Interfaces that make complex strategy work feel clear and guided."
  },
  {
    label: "Working Style",
    value: "Calm and editorial",
    copy: "Soft surfaces, tight hierarchy, and sharp decision-making moments."
  },
  {
    label: "Strength",
    value: "Clarity at scale",
    copy: "Translating messy business logic into flows people can trust."
  }
];

const featuredProjects: FeaturedProject[] = [
  {
    eyebrow: "Flagship Product",
    title: "REVANTA AI Workspace",
    description:
      "A strategic workspace for expansion planning, pricing, localization, and rollout decisions across India and international markets.",
    outcome: "Built to turn business inputs into action-ready growth systems.",
    tags: ["AI workflows", "Strategy system", "Decision UX"],
    variant: "workspace"
  },
  {
    eyebrow: "Tooling Layer",
    title: "Studio Tools Experience",
    description:
      "A guided tools interface for pricing, location planning, and scenario thinking, designed to feel structured without becoming rigid.",
    outcome: "Focuses on confident next steps instead of dashboard overload.",
    tags: ["Workflow design", "Interface systems", "Operational clarity"],
    variant: "studio"
  },
  {
    eyebrow: "Reporting Surface",
    title: "Signal Report Stories",
    description:
      "A report-driven layer that packages macro signals, market cues, and structured recommendations into a polished reading flow.",
    outcome: "Balances dense information with a light, visual reading rhythm.",
    tags: ["Data storytelling", "Visual hierarchy", "Insight delivery"],
    variant: "reports"
  }
];

const playgroundCards = [
  {
    title: "Intake Flow Sketches",
    copy: "Explorations around faster onboarding, cleaner prompts, and guided setup moments for complex products."
  },
  {
    title: "Motion Language",
    copy: "Small reveals, hover lifts, and softened transitions that make dense product surfaces feel more human."
  },
  {
    title: "Monochrome UI Studies",
    copy: "Interface experiments that rely on hierarchy, spacing, and form rather than decorative color alone."
  }
];

const visualCards = [
  {
    title: "Calm Surfaces",
    copy: "Warm neutrals, cool glows, and glassy panels that keep the interface elevated but grounded."
  },
  {
    title: "Sharp Copy Blocks",
    copy: "Editorial layouts with short, decisive language and enough whitespace for the message to land."
  },
  {
    title: "Product Portraits",
    copy: "Mock frames, stacked cards, and modular compositions that help product work read like a gallery."
  }
];

const aboutPoints = [
  "I like building products where brand thinking and interface logic feel like one system.",
  "The strongest work usually happens when the visual layer, the workflow, and the business model support each other.",
  "My sweet spot is shaping clarity: the view, the message, the next action, and the confidence to move."
];

const processSteps = [
  {
    title: "Frame the question",
    copy: "Clarify the business tension, the user decision, and the one thing the interface should make easier."
  },
  {
    title: "Shape the system",
    copy: "Translate the logic into flows, modules, visual hierarchy, and moments of momentum."
  },
  {
    title: "Polish the reading rhythm",
    copy: "Tighten copy, pacing, and layout so the product feels intentional from first glance to final action."
  }
];

const footerLinks = [
  { label: "Selected Work", href: "#work" },
  { label: "Playground", href: "#playground" },
  { label: "Visual Notes", href: "#visuals" },
  { label: "About", href: "#about" }
];

export const metadata: Metadata = {
  title: {
    absolute: "Ashish Suvarna | Portfolio"
  },
  description:
    "Portfolio website for Ashish Suvarna featuring AI product systems, digital experiences, and clean editorial interface direction.",
  authors: [{ name: "Ashish Suvarna" }],
  creator: "Ashish Suvarna",
  alternates: {
    canonical: absoluteUrl("/")
  },
  openGraph: {
    title: "Ashish Suvarna | Portfolio",
    description:
      "Explore portfolio work by Ashish Suvarna across AI product systems, workflow design, and digital brand experiences.",
    url: absoluteUrl("/"),
    siteName: "Ashish Suvarna",
    locale: "en_IN",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Ashish Suvarna | Portfolio",
    description:
      "Portfolio website for Ashish Suvarna featuring AI product systems, digital experiences, and clean editorial interface direction."
  }
};

function ProjectPreview({ variant }: { variant: PreviewVariant }) {
  if (variant === "workspace") {
    return (
      <div className="portfolio-preview portfolio-preview--workspace" aria-hidden="true">
        <div className="portfolio-preview-grid">
          <div className="portfolio-surface portfolio-surface--tall">
            <span className="portfolio-pill-ui">Market Signals</span>
            <span className="portfolio-line" style={{ width: "72%" }} />
            <span className="portfolio-line portfolio-line--soft" style={{ width: "48%" }} />
            <div className="portfolio-chart">
              <span className="portfolio-bar" style={{ height: "42%" }} />
              <span className="portfolio-bar" style={{ height: "68%" }} />
              <span className="portfolio-bar" style={{ height: "54%" }} />
              <span className="portfolio-bar" style={{ height: "82%" }} />
            </div>
          </div>

          <div className="portfolio-preview-stack">
            <div className="portfolio-surface">
              <span className="portfolio-pill-ui">Expansion Lens</span>
              <span className="portfolio-line" style={{ width: "82%" }} />
              <span className="portfolio-line portfolio-line--soft" style={{ width: "58%" }} />
            </div>
            <div className="portfolio-surface">
              <div className="portfolio-chip-grid">
                <span>Pricing</span>
                <span>City Fit</span>
                <span>Rollout</span>
                <span>Risk</span>
              </div>
            </div>
          </div>

          <div className="portfolio-preview-stack">
            <div className="portfolio-surface">
              <span className="portfolio-line" style={{ width: "68%" }} />
              <span className="portfolio-line portfolio-line--soft" style={{ width: "42%" }} />
              <div className="portfolio-mini-metric">
                <strong>14</strong>
                <span>signals aligned</span>
              </div>
            </div>
            <div className="portfolio-surface">
              <span className="portfolio-pill-ui">Priority Queue</span>
              <div className="portfolio-dot-row">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "studio") {
    return (
      <div className="portfolio-preview portfolio-preview--studio" aria-hidden="true">
        <div className="portfolio-preview-grid portfolio-preview-grid--studio">
          <div className="portfolio-surface portfolio-surface--tall">
            <span className="portfolio-pill-ui">Flow Setup</span>
            <div className="portfolio-step-list">
              <div className="portfolio-step">
                <span className="portfolio-step-dot" />
                <span>Business context</span>
              </div>
              <div className="portfolio-step">
                <span className="portfolio-step-dot" />
                <span>Scenario setup</span>
              </div>
              <div className="portfolio-step">
                <span className="portfolio-step-dot" />
                <span>Output framing</span>
              </div>
            </div>
          </div>

          <div className="portfolio-preview-stack">
            <div className="portfolio-surface">
              <span className="portfolio-line" style={{ width: "78%" }} />
              <div className="portfolio-connector-row">
                <span />
                <span />
                <span />
              </div>
            </div>
            <div className="portfolio-surface">
              <div className="portfolio-chip-grid">
                <span>Localization</span>
                <span>Launch</span>
                <span>Budget</span>
                <span>Property</span>
              </div>
            </div>
          </div>

          <div className="portfolio-preview-stack">
            <div className="portfolio-surface">
              <span className="portfolio-pill-ui">Action Cards</span>
              <span className="portfolio-line" style={{ width: "74%" }} />
              <span className="portfolio-line portfolio-line--soft" style={{ width: "55%" }} />
            </div>
            <div className="portfolio-surface">
              <div className="portfolio-dot-row">
                <span />
                <span />
                <span />
              </div>
              <span className="portfolio-line portfolio-line--soft" style={{ width: "64%" }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="portfolio-preview portfolio-preview--reports" aria-hidden="true">
      <div className="portfolio-report-stage">
        <div className="portfolio-report-stack">
          <div className="portfolio-surface">
            <span className="portfolio-pill-ui">Monthly Summary</span>
            <div className="portfolio-mini-metric">
              <strong>3.2x</strong>
              <span>growth narrative</span>
            </div>
          </div>
          <div className="portfolio-surface">
            <span className="portfolio-line" style={{ width: "75%" }} />
            <span className="portfolio-line portfolio-line--soft" style={{ width: "52%" }} />
          </div>
        </div>

        <div className="portfolio-device">
          <div className="portfolio-device-notch" />
          <div className="portfolio-device-screen">
            <span className="portfolio-line" style={{ width: "66%" }} />
            <div className="portfolio-device-card">
              <span className="portfolio-line portfolio-line--soft" style={{ width: "60%" }} />
              <span className="portfolio-line" style={{ width: "84%" }} />
            </div>
            <div className="portfolio-device-card portfolio-device-card--accent">
              <span className="portfolio-line" style={{ width: "48%" }} />
              <span className="portfolio-line portfolio-line--soft" style={{ width: "78%" }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeaturedProjectCard({ project }: { project: FeaturedProject }) {
  return (
    <article className="portfolio-card lift-card">
      <ProjectPreview variant={project.variant} />

      <div className="portfolio-card-body">
        <p className="mono-kicker">{project.eyebrow}</p>
        <h3 className="portfolio-card-title">{project.title}</h3>
        <p className="portfolio-card-copy">{project.description}</p>
        <p className="portfolio-card-note">{project.outcome}</p>

        <div className="portfolio-chip-row portfolio-chip-row--tight">
          {project.tags.map((tag) => (
            <span key={tag} className="portfolio-chip">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export default function HomePage() {
  return (
    <div id="top" className="portfolio-home -mx-4 sm:-mx-6 lg:-mx-10">
      <div className="portfolio-shell">
        <aside className="portfolio-sidebar reveal" style={{ animationDelay: "0.05s" }}>
          <div className="portfolio-avatar-wrap">
            <div className="portfolio-avatar">AS</div>
            <span className="portfolio-status-badge">Available for sharp digital builds</span>
          </div>

          <div>
            <p className="mono-kicker">Personal Portfolio</p>
            <p className="portfolio-sidebar-name">Ashish Suvarna</p>
            <p className="portfolio-sidebar-meta">@ashishsuvarna · India</p>
          </div>

          <p className="portfolio-sidebar-copy">
            Product systems, AI interfaces, and brand-aware digital experiences shaped for clarity, trust, and
            momentum.
          </p>

          <div className="portfolio-chip-row">
            <span className="portfolio-chip">AI Products</span>
            <span className="portfolio-chip">Interface Design</span>
            <span className="portfolio-chip">Brand Systems</span>
            <span className="portfolio-chip">Growth Ops</span>
          </div>

          <div className="portfolio-sidebar-actions">
            <Link href="#work" className="btn-black">
              View Work
            </Link>
            <Link href="#about" className="btn-ghost">
              Read About
            </Link>
          </div>

          <div className="portfolio-sidebar-panel">
            <p className="mono-kicker">Current Lens</p>
            <p className="portfolio-sidebar-note">
              Turning complex product, strategy, and market inputs into interfaces people can move through with ease.
            </p>
          </div>

          <nav className="portfolio-sidebar-nav" aria-label="Portfolio sections">
            {sectionLinks.map((item) => (
              <Link key={item.href} href={item.href}>
                <span>{item.label}</span>
                <span>↗</span>
              </Link>
            ))}
          </nav>
        </aside>

        <div className="portfolio-main">
          <div className="portfolio-pill-nav reveal" style={{ animationDelay: "0.08s" }}>
            {sectionLinks.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </div>

          <section className="portfolio-hero reveal" style={{ animationDelay: "0.12s" }}>
            <div className="portfolio-hero-grid">
              <div>
                <p className="mono-kicker">Selected Portfolio</p>
                <h1 className="portfolio-hero-title">
                  Designing calm, strategic digital systems that turn complexity into confident next steps.
                </h1>
                <p className="portfolio-hero-copy">
                  A curated selection of product systems, workflow thinking, and visual direction built with a clean
                  editorial rhythm. The experience is intentionally minimal up front, then richer as you move deeper.
                </p>

                <div className="action-row mt-6">
                  <Link href="#work" className="btn-black">
                    Explore Case Studies
                  </Link>
                  <Link href="#visuals" className="btn-ghost">
                    See Visual Notes
                  </Link>
                </div>
              </div>

              <div className="portfolio-highlight-stack">
                {heroHighlights.map((item) => (
                  <article key={item.label} className="portfolio-highlight-card">
                    <p className="mono-kicker">{item.label}</p>
                    <p className="portfolio-highlight-value">{item.value}</p>
                    <p className="portfolio-card-copy">{item.copy}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section id="work" className="portfolio-section reveal" style={{ animationDelay: "0.16s" }}>
            <div className="portfolio-section-head">
              <div>
                <p className="mono-kicker">Work</p>
                <h2 className="portfolio-section-title">Featured projects with product depth and visual restraint.</h2>
              </div>
              <p className="portfolio-section-copy">
                Each card is shaped like a gallery piece: clear framing, compact narrative, and a strong first visual
                read.
              </p>
            </div>

            <div className="portfolio-project-grid">
              {featuredProjects.map((project) => (
                <FeaturedProjectCard key={project.title} project={project} />
              ))}
            </div>
          </section>

          <section id="playground" className="portfolio-section reveal" style={{ animationDelay: "0.2s" }}>
            <div className="portfolio-section-head">
              <div>
                <p className="mono-kicker">Playground</p>
                <h2 className="portfolio-section-title">Experiments that sharpen the final product language.</h2>
              </div>
            </div>

            <div className="portfolio-note-grid">
              {playgroundCards.map((item) => (
                <article key={item.title} className="portfolio-note-card lift-card">
                  <p className="mono-kicker">Exploration</p>
                  <h3 className="portfolio-card-title">{item.title}</h3>
                  <p className="portfolio-card-copy">{item.copy}</p>
                </article>
              ))}
            </div>
          </section>

          <section id="visuals" className="portfolio-section reveal" style={{ animationDelay: "0.24s" }}>
            <div className="portfolio-section-head">
              <div>
                <p className="mono-kicker">Visuals</p>
                <h2 className="portfolio-section-title">A design language built on softness, order, and confidence.</h2>
              </div>
            </div>

            <div className="portfolio-note-grid">
              {visualCards.map((item) => (
                <article key={item.title} className="portfolio-note-card portfolio-note-card--visual lift-card">
                  <div className="portfolio-visual-orb" aria-hidden="true" />
                  <p className="mono-kicker">Visual Principle</p>
                  <h3 className="portfolio-card-title">{item.title}</h3>
                  <p className="portfolio-card-copy">{item.copy}</p>
                </article>
              ))}
            </div>
          </section>

          <section id="about" className="portfolio-section reveal" style={{ animationDelay: "0.28s" }}>
            <div className="portfolio-about-grid">
              <article className="portfolio-about-card">
                <p className="mono-kicker">About</p>
                <h2 className="portfolio-section-title">The goal is simple: make meaningful work feel easy to trust.</h2>
                <div className="portfolio-about-list">
                  {aboutPoints.map((point) => (
                    <p key={point}>{point}</p>
                  ))}
                </div>
              </article>

              <article className="portfolio-about-card">
                <p className="mono-kicker">Process</p>
                <div className="portfolio-process-list">
                  {processSteps.map((step) => (
                    <div key={step.title} className="portfolio-process-step">
                      <h3>{step.title}</h3>
                      <p>{step.copy}</p>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          </section>

          <footer id="contact" className="portfolio-footer reveal" style={{ animationDelay: "0.32s" }}>
            <div>
              <p className="mono-kicker">Contact</p>
              <h2 className="portfolio-footer-title">
                Open to thoughtful product collaborations, focused design builds, and sharp digital storytelling.
              </h2>
            </div>

            <div className="portfolio-footer-links">
              {footerLinks.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label} ↗
                </Link>
              ))}
            </div>

            <p className="portfolio-footer-copy">© 2026 Ashish Suvarna</p>
          </footer>
        </div>
      </div>
    </div>
  );
}
