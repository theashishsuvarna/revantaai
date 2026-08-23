"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";

import { buildWorkspaceBrief, companyGoal, fetchCurrentIntake } from "@/lib/intake";
import { clearWorkspaceChatHistory, fetchWorkspaceChatHistory, runWorkspaceChat } from "@/lib/intelligence";
import { ChatTurn, CompanyIntelligenceResponse, IntakeRecord } from "@/lib/types";
import { useUserStore } from "@/store/userStore";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  localityLabel?: string;
  localityNote?: string;
  confidenceLabel?: string;
  followUps?: string[];
  intelligence?: CompanyIntelligenceResponse;
};

function sourceLabel(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    return host;
  } catch {
    return "Source";
  }
}

function formatAssistantReply(data: CompanyIntelligenceResponse): string {
  const topCity = data.recommended_cities[0];
  const supportingCities = data.recommended_cities.slice(1, 4);
  const formatLines = topCity?.format_bias?.length
    ? topCity.format_bias.map((item, index) => `${index + 1}. ${item}`)
    : ["1. Format guidance will appear after city ranking is ready."];
  const leadCityLines = topCity
    ? [
        `1. ${topCity.city}, ${topCity.state} | fit ${topCity.fit_score ?? "-"}/100 | ${topCity.launch_role} | ${topCity.consumer_signal}`,
        `2. Advisory: ${topCity.advisory_note}`
      ]
    : ["1. India city ranking is not available for this query yet."];
  const cityLines = supportingCities.length
    ? supportingCities.map(
        (city, index) =>
          `${index + 1}. ${city.city}, ${city.state} | fit ${city.fit_score ?? "-"}/100 | ${city.launch_role} | ${city.consumer_signal}`
      )
    : ["1. No secondary city is stronger than the current lead city yet."];

  const macroLines = data.market_macro.length
    ? data.market_macro.map((item) => `- ${item.label}: ${item.value} (${item.period})`)
    : ["- India macro reference is temporarily unavailable."];
  const watchoutLines = data.strategic_watchouts.length
    ? data.strategic_watchouts.map((item) => `- ${item}`)
    : ["- No major watchout flagged yet."];
  const nextMoveLines = data.next_moves.length
    ? data.next_moves.map((item) => `- ${item}`)
    : ["- The next move will appear after the first city decision is locked."];
  const productLines = data.launch_products.length
    ? data.launch_products.map((item) => `- ${item}`)
    : ["- Product shortlist is not ready yet."];
  const storeLines = data.store_strategy.length
    ? data.store_strategy.map((item) => `- ${item}`)
    : ["- Store strategy will appear after city ranking is ready."];
  const pricingLines = data.pricing_strategy.length
    ? data.pricing_strategy.map((item) => `- ${item}`)
    : ["- Pricing direction is not ready yet."];
  const ambassadorLines = data.ambassador_suggestions.length
    ? data.ambassador_suggestions.map((item) => `- ${item}`)
    : ["- Ambassador fit suggestions are not ready yet."];
  const microMarketLines = data.micro_markets.length
    ? data.micro_markets.map(
        (item, index) =>
          `${index + 1}. ${item.area_name}, ${item.city} | ${item.launch_role} | ${item.ideal_format} | ${item.fit_reason}`
      )
    : ["1. Micro-market ranking is not ready yet."];
  const partnerLines = data.partner_stack.length
    ? data.partner_stack.slice(0, 5).map((item) => `- ${item.category}: ${item.search_area} | ${item.rationale}`)
    : ["- Local execution partner stack is not ready yet."];

  const sectionBlock = (title: string, lines: string[]) => [title, ...lines, ""];
  const dynamicBlocks: string[] = [];
  for (const focus of data.focus_modules) {
    if (focus === "products") {
      dynamicBlocks.push(...sectionBlock("Products or models to push first", productLines));
    }
    if (focus === "stores") {
      dynamicBlocks.push(...sectionBlock("Store and city strategy", storeLines));
      dynamicBlocks.push(...sectionBlock(`Best micro-markets inside ${data.focus_city || "the focus city"}`, microMarketLines));
      dynamicBlocks.push(...sectionBlock("Local execution partner stack", partnerLines));
    }
    if (focus === "pricing") {
      dynamicBlocks.push(...sectionBlock("Pricing direction for India", pricingLines));
    }
    if (focus === "ambassador") {
      dynamicBlocks.push(...sectionBlock("Indian ambassador fit candidates", ambassadorLines));
    }
  }

  if (data.matched_brand == null) {
    return [
      "Company direction",
      data.direct_answer,
      "",
      data.narrative,
      "",
      `Confidence: ${data.confidence_label || "Directional confidence"}`,
      "",
      `Detected business type: ${data.matched_business_type}`,
      "",
      "What REVANTA found",
      ...data.bullets.map((item) => `- ${item}`),
      "",
      "Best India city right now",
      ...leadCityLines,
      "",
      "Next cities to watch",
      ...cityLines,
      "",
      "Recommended launch formats",
      ...formatLines,
      "",
      ...dynamicBlocks,
      "",
      "Key watchouts",
      ...watchoutLines,
      "",
      "Recommended next moves",
      ...nextMoveLines,
      "",
      "Locality transparency",
      `- ${data.locality_transparency_label || "Locality layer not available"}`,
      `- ${data.locality_transparency_note || "REVANTA will indicate whether an area is curated or inferred once locality output is available."}`,
      "",
      "India market reference",
      ...macroLines
    ].join("\n");
  }

  const company = data.matched_brand;
  const products = company.top_products.length ? company.top_products : [company.what_it_makes];
  const founders = company.founders.length ? company.founders.join(", ") : "Public founder data not clearly available";

  return [
    `${company.brand} overview`,
    data.direct_answer,
    "",
    `Confidence: ${data.confidence_label || "Good confidence"}`,
    "",
    `- Founded: ${company.founded_year || "Not clearly available"}`,
    `- Founders: ${founders}`,
    `- Headquarters: ${company.headquarters}`,
    `- Business type: ${data.matched_business_type}`,
    `- Latest metric: ${company.latest_metric_label} - ${company.latest_metric_value} (${company.metric_period})`,
    "",
    "What the company sells",
    ...products.slice(0, 6).map((item) => `- ${item}`),
    "",
    ...dynamicBlocks,
    "India move recommended now",
    ...data.bullets.map((item) => `- ${item}`),
    "",
    "Best India city right now",
    ...leadCityLines,
    "",
    "Next cities to watch",
    ...cityLines,
    "",
    `Best micro-markets inside ${data.focus_city || "the focus city"}`,
    ...microMarketLines,
    "",
    "Local execution partner stack",
    ...partnerLines,
    "",
    "Key watchouts",
    ...watchoutLines,
    "",
    "Recommended next moves",
    ...nextMoveLines,
    "",
    "Locality transparency",
    `- ${data.locality_transparency_label || "Locality layer not available"}`,
    `- ${data.locality_transparency_note || "REVANTA will indicate whether an area is curated or inferred once locality output is available."}`,
    "",
    "Recommended launch formats",
    ...formatLines,
    "",
    "India market reference",
    ...macroLines
  ].join("\n");
}

function messagesFromTurns(turns: ChatTurn[]): Message[] {
  if (turns.length === 0) {
    return [
      {
        id: "m0",
        role: "assistant",
        content: "Start with the company. REVANTA will verify the business, list the actual products or services, and return the strongest India expansion direction for follow-up questions."
      }
    ];
  }

  return turns.flatMap((turn) => [
    {
      id: `u-${turn.id}`,
      role: "user" as const,
      content: turn.query_text
    },
      {
        id: `a-${turn.id}`,
        role: "assistant" as const,
        content: formatAssistantReply(turn.response),
        sources: turn.response.source_urls,
        localityLabel: turn.response.locality_transparency_label,
        localityNote: turn.response.locality_transparency_note,
        confidenceLabel: turn.response.confidence_label,
        followUps: turn.response.suggested_follow_ups,
        intelligence: turn.response
      }
    ]);
}

export default function StudioChatPage() {
  const router = useRouter();
  const token = useUserStore((state) => state.token);
  const name = useUserStore((state) => state.name);
  const email = useUserStore((state) => state.email);
  const feedRef = useRef<HTMLDivElement | null>(null);

  const [intake, setIntake] = useState<IntakeRecord | null>(null);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [activeCompany, setActiveCompany] = useState("");
  const [historyTurns, setHistoryTurns] = useState<ChatTurn[]>([]);
  const activeRequest = useRef<boolean>(true);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "m0",
      role: "assistant",
      content: "Start with the company. REVANTA will verify the business, list the actual products or services, and return the strongest India expansion direction for follow-up questions."
    }
  ]);

  useEffect(() => {
    if (token != null) {
      return;
    }
    router.replace("/login?returnTo=%2Fstudio%2Fchat");
  }, [token, router]);

  useEffect(() => {
    activeRequest.current = true;
    if (token == null) {
      return;
    }

    void (async () => {
      const [currentIntake, turns] = await Promise.all([fetchCurrentIntake(token), fetchWorkspaceChatHistory(token)]);
      if (activeRequest.current === false) {
        return;
      }
      setIntake(currentIntake);
      setHistoryTurns(turns);
      setMessages(messagesFromTurns(turns));
      if (currentIntake?.payload.company_name) {
        setActiveCompany(currentIntake.payload.company_name);
      }
    })();

    return () => {
      activeRequest.current = false;
    };
  }, [token]);

  useEffect(() => {
    const node = feedRef.current;
    if (node == null) {
      return;
    }
    node.scrollTo({
      top: node.scrollHeight,
      behavior: "smooth"
    });
  }, [messages, isThinking]);

  const workspaceBrief = buildWorkspaceBrief(intake?.payload);
  const currentGoal = companyGoal(intake?.payload);
  const firstName = (name || "Team").split(" ")[0];
  const showHeroState = messages.length === 1 && isThinking === false;
  const cacheKey = `revanta:chat:${intake?.payload.company_name || activeCompany || email || "workspace"}`;

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    try {
      const cached = window.localStorage.getItem(cacheKey);
      if (!cached) {
        return;
      }
      const parsed = JSON.parse(cached) as ChatTurn[];
      if (Array.isArray(parsed) && parsed.length > 0 && historyTurns.length === 0) {
        setHistoryTurns(parsed);
        setMessages(messagesFromTurns(parsed));
      }
    } catch {}
  }, [cacheKey, historyTurns.length]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    try {
      if (historyTurns.length > 0) {
        window.localStorage.setItem(cacheKey, JSON.stringify(historyTurns));
      }
    } catch {}
  }, [cacheKey, historyTurns]);

  if (token == null) {
    return null;
  }

  const submitMessage = async (rawValue: string) => {
    const text = rawValue.trim();
    if (text === "" || isThinking) {
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        role: "user",
        content: text
      }
    ]);
    setInput("");
    setIsThinking(true);

    try {
      const response = await runWorkspaceChat(token, text);
      const turns = await fetchWorkspaceChatHistory(token);
      setHistoryTurns(turns);
      setMessages(messagesFromTurns(turns));
      if (response.matched_brand?.brand) {
        setActiveCompany(response.matched_brand.brand);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: "The live company lookup is not responding right now. Keep the backend running and try again in a moment.",
          confidenceLabel: "Backend unavailable"
        }
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitMessage(input);
  };

  const companyLabel = intake?.payload.company_name || activeCompany || "No company selected";
  const historyPreview = [...historyTurns].slice(-6).reverse();
  const clearHistory = async () => {
    if (isThinking) {
      return;
    }
    try {
      await clearWorkspaceChatHistory(token);
      setHistoryTurns([]);
      setMessages(messagesFromTurns([]));
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(cacheKey);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: "I could not clear the saved chat history right now. Please try again."
        }
      ]);
    }
  };

  return (
    <div className="studio-shell reveal" style={{ animationDelay: "0.04s" }}>
      <div className="studio-shell__glow studio-shell__glow--one" />
      <div className="studio-shell__glow studio-shell__glow--two" />

      <section className="studio-grid">
        <aside className="studio-rail">
          <div className="studio-rail__card">
            <p className="studio-label">REVANTA AI Chat</p>
            <h1 className="studio-title">Hi {firstName}, keep the answers tied to one company.</h1>
            <p className="studio-subtitle">
              Ask follow-up questions naturally. REVANTA keeps the chat anchored to the company saved in your workspace
              unless you switch to a new company brief.
            </p>
          </div>

          <div className="studio-rail__card">
            <p className="studio-label">Current workspace</p>
            <div className="studio-metric-list">
              <div>
                <span>Company</span>
                <strong>{companyLabel}</strong>
              </div>
              <div>
                <span>Goal</span>
                <strong>{currentGoal || "Add the goal in profile for sharper tool outputs"}</strong>
              </div>
              <div>
                <span>Context brief</span>
                <strong>{workspaceBrief || "Set the company context in profile"}</strong>
              </div>
            </div>
          </div>

          <div className="studio-rail__card">
            <div className="flex items-center justify-between gap-3">
              <p className="studio-label">Saved chat memory</p>
              <button type="button" onClick={() => void clearHistory()} className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500 transition hover:text-zinc-900">
                Clear
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {historyPreview.length > 0 ? (
                historyPreview.map((turn) => (
                  <button
                    key={turn.id}
                    type="button"
                    onClick={() => setInput(turn.query_text)}
                    className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-3 text-left text-sm leading-6 text-zinc-700 transition hover:border-zinc-900 hover:bg-white hover:text-zinc-950"
                  >
                    {turn.query_text}
                  </button>
                ))
              ) : (
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-3 text-sm leading-6 text-zinc-600">
                  No saved turns yet. The next company question will be stored against this workspace.
                </div>
              )}
            </div>
          </div>

          <div className="studio-rail__card">
            <p className="studio-label">Ask next</p>
            <div className="studio-chip-list">
              <button type="button" onClick={() => setInput(`Which products or models should ${companyLabel} push first in India?`)} className="studio-suggest">
                Products and models
              </button>
              <button type="button" onClick={() => setInput(`Which India cities and store formats should ${companyLabel} enter first?`)} className="studio-suggest">
                Cities and stores
              </button>
              <button type="button" onClick={() => setInput(`If ${companyLabel} starts in Mumbai, which exact micro-markets and streets should it target first?`)} className="studio-suggest">
                Mumbai micro-markets
              </button>
              <button type="button" onClick={() => setInput(`Which Indian actor, celebrity, or sportsperson should ${companyLabel} consider as brand ambassador?`)} className="studio-suggest">
                Ambassador fit
              </button>
            </div>
          </div>
        </aside>

        <section className="studio-main">
          <div className="studio-window">
            <header className="studio-window__header">
              <div>
                <p className="studio-label">Workspace Intelligence</p>
                <h2 className="studio-window__title">Company intelligence for your active workspace</h2>
              </div>
              <div className="studio-status">
                <span className="studio-status__dot" />
                Active company context
              </div>
            </header>

            <div ref={feedRef} className="studio-feed">
              {showHeroState ? (
                <div className="studio-empty">
                  <div className="studio-empty__orb" />
                  <p className="studio-label">Start with the company you are building</p>
                  <h3>{companyLabel === "No company selected" ? "Ask for any company and we will build the India move." : `Ask about ${companyLabel} and build the India move.`}</h3>
                  <p>
                    {companyLabel === "No company selected"
                      ? "Example: global premium coffee chain entering India"
                      : `Workspace goal: ${currentGoal || "define launch cities, product focus, and format"}`}
                  </p>
                  <div className="mt-6 grid gap-3 md:grid-cols-3">
                    <div className="rounded-[1.1rem] border border-zinc-200 bg-white/80 p-4 text-left">
                      <p className="studio-label">What comes back</p>
                      <p className="mt-2 text-sm leading-6 text-zinc-700">Actual company context, products or services, city fit, and micro-market shortlist.</p>
                    </div>
                    <div className="rounded-[1.1rem] border border-zinc-200 bg-white/80 p-4 text-left">
                      <p className="studio-label">Area precision</p>
                      <p className="mt-2 text-sm leading-6 text-zinc-700">Mumbai and Pune queries can go down to pockets like Bandra, Dadar, Mohammed Ali Road, Koregaon Park, and Baner.</p>
                    </div>
                    <div className="rounded-[1.1rem] border border-zinc-200 bg-white/80 p-4 text-left">
                      <p className="studio-label">Execution stack</p>
                      <p className="mt-2 text-sm leading-6 text-zinc-700">Tools connect the same company context to brokers, designers, fit-out vendors, and other local launch partners.</p>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="space-y-4">
                {messages.map((message) => (
                  <div key={message.id} className={`studio-message-wrap ${message.role === "user" ? "is-user" : ""}`}>
                    <div className="studio-avatar">{message.role === "assistant" ? "RA" : "YO"}</div>
                    <div className="min-w-0 flex-1">
                      <article className={`studio-message ${message.role === "assistant" ? "is-assistant" : "is-user"}`}>
                        {message.content}
                      </article>
                      {message.role === "assistant" && message.intelligence ? (
                        <div className="mt-3 grid gap-3">
                          <div className="flex flex-wrap gap-2">
                            {message.confidenceLabel ? (
                              <span className="studio-source-pill">{message.confidenceLabel}</span>
                            ) : null}
                            <span className="studio-source-pill">{message.intelligence.matched_business_type}</span>
                            {message.intelligence.focus_city ? (
                              <span className="studio-source-pill">Lead city: {message.intelligence.focus_city}</span>
                            ) : null}
                          </div>

                          {message.intelligence.direct_answer ? (
                            <div className="rounded-[1.15rem] border border-zinc-200 bg-white/90 px-4 py-3">
                              <p className="studio-label">Direct answer</p>
                              <p className="mt-2 text-sm leading-7 text-zinc-800">{message.intelligence.direct_answer}</p>
                            </div>
                          ) : null}

                          {message.intelligence.strategic_watchouts.length > 0 ? (
                            <div className="rounded-[1.15rem] border border-zinc-200 bg-zinc-50/90 px-4 py-3">
                              <p className="studio-label">Key watchouts</p>
                              <ul className="mt-2 space-y-2 text-sm leading-7 text-zinc-700">
                                {message.intelligence.strategic_watchouts.slice(0, 3).map((item) => (
                                  <li key={item}>• {item}</li>
                                ))}
                              </ul>
                            </div>
                          ) : null}

                          {message.followUps && message.followUps.length > 0 ? (
                            <div>
                              <p className="studio-label">Ask next</p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {message.followUps.slice(0, 4).map((item) => (
                                  <button
                                    key={item}
                                    type="button"
                                    onClick={() => setInput(item)}
                                    className="rounded-full border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 transition hover:border-zinc-900 hover:text-zinc-950"
                                  >
                                    {item}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ) : null}
                        </div>
                      ) : null}
                      {message.role === "assistant" && message.sources && message.sources.length > 0 ? (
                        <div className="studio-source-row">
                          {message.localityLabel ? (
                            <span className="studio-source-pill" title={message.localityNote || message.localityLabel}>
                              {message.localityLabel}
                            </span>
                          ) : null}
                          {message.sources.map((source) => (
                            <a key={source} href={source} target="_blank" rel="noreferrer" className="studio-source-pill">
                              {sourceLabel(source)}
                            </a>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>
                ))}

                {isThinking ? (
                  <div className="studio-message-wrap">
                    <div className="studio-avatar">RA</div>
                    <article className="studio-message is-assistant">
                      <span className="studio-typing">
                        <span />
                        <span />
                        <span />
                      </span>
                      Verifying the company, checking the active workspace brief, and ranking India-fit outputs...
                    </article>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="studio-composer-wrap">
              <div className="studio-shortcuts">
                <button type="button" onClick={() => setInput(`Who founded ${companyLabel}?`)}>Founders</button>
                <button type="button" onClick={() => setInput(`Which products or models should ${companyLabel} push first in India?`)}>Product Push</button>
                <button type="button" onClick={() => setInput(`Which city and store format should ${companyLabel} launch first in India?`)}>Launch City</button>
                <button type="button" onClick={() => setInput(`Where exactly in Mumbai should ${companyLabel} start first?`)}>Mumbai Areas</button>
                <button type="button" onClick={() => setInput(`What pricing direction should ${companyLabel} use in India?`)}>Pricing</button>
              </div>

              <form onSubmit={onSubmit} className="studio-composer">
                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ask about the company, product focus, city feasibility, pricing, localization, or rollout..."
                  className="studio-input"
                  rows={1}
                />
                <div className="studio-composer__actions">
                  <Link href="/workspace" className="studio-text-action">
                    Workspace
                  </Link>
                  <Link href="/profile" className="studio-text-action">
                    Profile
                  </Link>
                  <button
                    type="submit"
                    disabled={isThinking || input.trim() === ""}
                    className="studio-send disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Send
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </section>
    </div>
  );
}
