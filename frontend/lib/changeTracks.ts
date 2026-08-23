export type ChangeTrack = {
  slug: string;
  title: string;
  summary: string;
  outcomes: string[];
  sections: {
    label: string;
    title: string;
    points: string[];
  }[];
};

export const changeTracks: ChangeTrack[] = [
  {
    slug: "market-entry-architecture",
    title: "Market Entry Architecture",
    summary: "Translate a broad expansion brief into one lead city, one first micro-market, one format choice, and a staged entry path.",
    outcomes: ["Lead-city decision", "First-zone shortlist", "Format economics", "Phase gate sequence"],
    sections: [
      {
        label: "What gets solved",
        title: "Remove random city selection",
        points: [
          "Converts a broad expansion ask into one target city and one launch order.",
          "Protects capital by avoiding simultaneous rollout across weak markets.",
          "Maps preferred format, budget, and catchment style into the right city logic.",
        ],
      },
      {
        label: "What REVANTA builds",
        title: "Launch architecture",
        points: [
          "Target city and next-city shortlist",
          "Area-level recommendation inside the target city",
          "Flagship / mall / high-street / kiosk format recommendation",
          "Street-smart demand rationale and execution watchouts",
        ],
      },
      {
        label: "Client output",
        title: "Boardroom-ready decision layer",
        points: [
          "Where to launch first",
          "Why that exact area wins",
          "What to validate before lease signing",
          "Which pages and tools to open next",
        ],
      },
    ],
  },
  {
    slug: "localization-and-operations",
    title: "Localization and Operations",
    summary: "Adapt offer, pricing, message, and service flow to local behavior without breaking the core brand promise.",
    outcomes: ["Offer adaptation", "Pricing localization", "Communication shift", "Operational SOPs"],
    sections: [
      {
        label: "What gets solved",
        title: "Avoid blind copy-paste expansion",
        points: [
          "Helps a brand enter a new city or market with local fit instead of generic rollout.",
          "Separates what must stay global from what should adapt locally.",
          "Reduces failure from wrong product mix, pricing mismatch, or irrelevant communication.",
        ],
      },
      {
        label: "What REVANTA builds",
        title: "Localization layer",
        points: [
          "Hero offer versus support offer logic",
          "India-friendly naming and packaging suggestions",
          "Service or store-flow corrections for local catchments",
          "Operational notes for repeatability and margin control",
        ],
      },
      {
        label: "Client output",
        title: "Ready-to-execute adaptation brief",
        points: [
          "What to rename, repackage, or localize",
          "What should remain untouched",
          "Which city should be the first localization test market",
          "What operational controls must be in place before launch",
        ],
      },
    ],
  },
  {
    slug: "property-branding-studio",
    title: "Property Branding Studio",
    summary: "Connect property, interiors, fixtures, signage, and branding into one real launch system instead of fragmented vendor work.",
    outcomes: ["Site logic", "Brand fit-out layer", "Vendor stack", "Property-to-launch plan"],
    sections: [
      {
        label: "What gets solved",
        title: "Stop property and branding from drifting apart",
        points: [
          "Ensures the chosen site fits the product, price, and brand experience.",
          "Connects area decision with broker, designer, signage, interior, and furniture work.",
          "Avoids weak launches caused by good areas but poor execution layers.",
        ],
      },
      {
        label: "What REVANTA builds",
        title: "Property to experience stack",
        points: [
          "Exact site pockets for inspection",
          "Property and fit-out partner search stack",
          "Branding and store-surface requirements",
          "Launch-readiness checklist from lease to opening week",
        ],
      },
      {
        label: "Client output",
        title: "Real-world launch stack",
        points: [
          "Which area to inspect first",
          "Which local execution partners to contact",
          "What store design cues matter for that catchment",
          "How site, interiors, and identity should align",
        ],
      },
    ],
  },
  {
    slug: "growth-control-tower",
    title: "Growth Control Tower",
    summary: "Track the company after launch using city, area, pricing, and execution signals so scaling decisions stay disciplined.",
    outcomes: ["Progress tracking", "KPI watchouts", "Scale/no-scale logic", "Corrective actions"],
    sections: [
      {
        label: "What gets solved",
        title: "Avoid scaling on noise",
        points: [
          "Stops expansion from being driven by excitement instead of evidence.",
          "Tracks whether the first city and area are truly ready for the next move.",
          "Adds a correction layer before budget leakage becomes permanent.",
        ],
      },
      {
        label: "What REVANTA builds",
        title: "Post-launch decision system",
        points: [
          "Progress by company, city, and phase",
          "Operational watchouts and next moves",
          "City-level and area-level rollout readiness",
          "Report-ready summaries for internal review",
        ],
      },
      {
        label: "Client output",
        title: "Scale-ready reporting",
        points: [
          "What is working now",
          "What should be corrected now",
          "When to expand into the next city",
          "Which reports and tools should be used for the next wave",
        ],
      },
    ],
  },
];

export function getChangeTrack(slug: string): ChangeTrack | undefined {
  return changeTracks.find((track) => track.slug === slug);
}
