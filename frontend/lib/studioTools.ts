export type StudioTool = {
  slug: string;
  title: string;
  description: string;
  focus: string;
  defaultQuery: string;
  requiredPlan: "core" | "growth" | "setup";
  heroLabel: string;
  primarySectionTitle: string;
  secondarySectionTitle: string;
  tertiarySectionTitle: string;
  category: string;
  stage: string;
  outcome: string;
  deliverables: string[];
  linkedToolSlugs: string[];
};

export const studioTools: StudioTool[] = [
  {
    slug: "market-sizing",
    title: "Market Sizing",
    description: "Choose the one India market that deserves the first move before capital gets spread too early.",
    focus: "City priority, category fit, demand logic, and launch role.",
    defaultQuery: "Premium coffee chain moving from Delhi to Mumbai",
    requiredPlan: "core",
    heroLabel: "Demand Priority",
    primarySectionTitle: "Lead city",
    secondarySectionTitle: "Why the demand concentrates here",
    tertiarySectionTitle: "Next markets to watch",
    category: "Market Intelligence",
    stage: "Decide the first market",
    outcome: "One lead city, supporting cities, and the strongest reason to move there first.",
    deliverables: ["Lead city", "Top demand signals", "Next cities to watch"],
    linkedToolSlugs: ["location-planner", "pricing-ladder", "competitor-radar"]
  },
  {
    slug: "pricing-ladder",
    title: "Pricing Ladder",
    description: "Build the India price architecture around actual products, positioning, and consumer acceptance bands.",
    focus: "Entry band, hero tier, premium ceiling, and discount guardrails.",
    defaultQuery: "Global apparel label entering Mumbai premium retail",
    requiredPlan: "core",
    heroLabel: "Price Architecture",
    primarySectionTitle: "India pricing direction",
    secondarySectionTitle: "Products driving the ladder",
    tertiarySectionTitle: "Benchmark cities",
    category: "Commercial Strategy",
    stage: "Define how to sell",
    outcome: "A usable India pricing structure instead of a generic premium or affordable label.",
    deliverables: ["Entry and hero band", "Premium ceiling", "Pricing watchouts"],
    linkedToolSlugs: ["market-sizing", "localization-check", "rollout-simulator"]
  },
  {
    slug: "location-planner",
    title: "Location Planner",
    description: "Translate the brief into a city order and rollout sequence instead of guessing where to open after the first launch.",
    focus: "Lead city, support city sequence, rollout logic, and format fit.",
    defaultQuery: "Consumer electronics brand expanding from Bengaluru to Hyderabad and Mumbai",
    requiredPlan: "growth",
    heroLabel: "Launch Geography",
    primarySectionTitle: "Best city to enter first",
    secondarySectionTitle: "Exact micro-markets",
    tertiarySectionTitle: "Support city sequence",
    category: "Expansion Planning",
    stage: "Sequence the rollout",
    outcome: "A city-by-city path with the right format bias for each market.",
    deliverables: ["Lead city", "Expansion order", "Format bias"],
    linkedToolSlugs: ["store-locator", "market-sizing", "rollout-simulator"]
  },
  {
    slug: "store-locator",
    title: "Store Locator",
    description: "Move from city-level advice to the exact neighborhoods, streets, and clusters where the first outlet should be tested.",
    focus: "Micro-markets, daypart logic, first store zones, and launch pocket selection.",
    defaultQuery: "Shawarma brand moving from Delhi to Mumbai",
    requiredPlan: "growth",
    heroLabel: "Store Rollout",
    primarySectionTitle: "First store zones",
    secondarySectionTitle: "Area-level rationale",
    tertiarySectionTitle: "Store support stack",
    category: "Micro-Market Intelligence",
    stage: "Choose the exact area",
    outcome: "A real launch pocket inside the city, not just the city name.",
    deliverables: ["Exact area shortlist", "Daypart fit", "Why this area works"],
    linkedToolSlugs: ["location-planner", "plot-viewer", "partner-network"]
  },
  {
    slug: "plot-viewer",
    title: "Plot Viewer",
    description: "Evaluate destination-scale sites, larger stores, showrooms, and owned-plot strategies with a more physical real-estate lens.",
    focus: "Site pocket, inspection shortlist, plot feasibility, and build-out logic.",
    defaultQuery: "Furniture brand looking for large-format site in Pune",
    requiredPlan: "setup",
    heroLabel: "Property Planning",
    primarySectionTitle: "Best city for large-format real estate",
    secondarySectionTitle: "Site pockets to inspect",
    tertiarySectionTitle: "Property and fit-out network",
    category: "Property Strategy",
    stage: "Validate physical site fit",
    outcome: "A tighter shortlist for plot or large-format real-estate discovery.",
    deliverables: ["Site pockets", "Plot-oriented guidance", "Inspection path"],
    linkedToolSlugs: ["store-locator", "partner-network", "rollout-simulator"]
  },
  {
    slug: "partner-network",
    title: "Partner Network",
    description: "Build the real operator stack around the chosen area: brokers, interior teams, signage, fit-out, graphics, and launch vendors.",
    focus: "Real-estate agents, branding vendors, interiors, furniture, fabrication, and local execution.",
    defaultQuery: "Premium cafe launch in Bandra West Mumbai",
    requiredPlan: "setup",
    heroLabel: "Execution Network",
    primarySectionTitle: "Partner stack for the lead area",
    secondarySectionTitle: "Search-ready local leads",
    tertiarySectionTitle: "Area context",
    category: "Launch Operations",
    stage: "Build the local network",
    outcome: "A usable launch partner stack mapped to the exact predicted pocket.",
    deliverables: ["Broker searches", "Interiors and branding", "Execution links"],
    linkedToolSlugs: ["store-locator", "plot-viewer", "rollout-simulator"]
  },
  {
    slug: "localization-check",
    title: "Localization Check",
    description: "Protect the brand core while deciding what should change in communication, product mix, naming, packaging, and support offer.",
    focus: "Offer adaptation, naming, packaging, communication, and India-facing adjustments.",
    defaultQuery: "Global quick-service restaurant chain entering India",
    requiredPlan: "growth",
    heroLabel: "Localization Layer",
    primarySectionTitle: "What to localize first",
    secondarySectionTitle: "Offer and communication moves",
    tertiarySectionTitle: "Best test market",
    category: "Brand Adaptation",
    stage: "Adapt without breaking the brand",
    outcome: "A practical localization layer instead of random changes to the brand.",
    deliverables: ["Offer changes", "Communication moves", "Localization watchouts"],
    linkedToolSlugs: ["pricing-ladder", "competitor-radar", "market-sizing"]
  },
  {
    slug: "competitor-radar",
    title: "Competitor Radar",
    description: "Read the category pressure around the chosen market and decide whether to enter, differentiate, or avoid.",
    focus: "Competitive density, whitespace, positioning pressure, and entry risk.",
    defaultQuery: "International beauty brand entering India",
    requiredPlan: "growth",
    heroLabel: "Competitive Positioning",
    primarySectionTitle: "Lead city pressure test",
    secondarySectionTitle: "Positioning and whitespace",
    tertiarySectionTitle: "Where to defend and win",
    category: "Competitive Intelligence",
    stage: "Pressure-test the move",
    outcome: "A stronger view on where the company can actually win, not just launch.",
    deliverables: ["Pressure city", "Whitespace", "Competitive posture"],
    linkedToolSlugs: ["market-sizing", "localization-check", "pricing-ladder"]
  },
  {
    slug: "rollout-simulator",
    title: "Rollout Simulator",
    description: "Turn the brief into a phased execution path with checkpoints, dependencies, and what happens after the first store or market.",
    focus: "Phase order, execution checkpoints, cluster logic, and scale discipline.",
    defaultQuery: "Automotive premium brand entering India premium segment",
    requiredPlan: "setup",
    heroLabel: "Rollout Sequence",
    primarySectionTitle: "Phase 1 launch city",
    secondarySectionTitle: "Execution path",
    tertiarySectionTitle: "Expansion order",
    category: "Execution Planning",
    stage: "Translate strategy into action",
    outcome: "A realistic rollout path with phases, dependencies, and scale timing.",
    deliverables: ["Phase order", "Next moves", "Execution watchouts"],
    linkedToolSlugs: ["location-planner", "partner-network", "plot-viewer"]
  }
];

export function getStudioTool(slug: string): StudioTool | undefined {
  return studioTools.find((tool) => tool.slug === slug);
}
