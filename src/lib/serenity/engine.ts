// Simulated Serenity Skill engine.
//
// Runs the skill's research workflow (SKILL.md steps 1-9) against the curated
// knowledge base plus the live mention statistics, and scores the result with
// the exact bottleneck-scorecard math from skill/scripts/serenity_scorecard.py.
//
// In a deployment with a backend, this same shape would be produced by Claude
// running the skill via scripts/analyze.mjs; the UI treats both identically.

import type {
  AnalysisResult,
  ComparisonAnalysis,
  SerenityAnalysis,
  ThemeAnalysis,
  TickerAggregate,
} from "@/types";
import { KNOWLEDGE, buildChain, type TickerKnowledge } from "./knowledge";
import { scoreCard } from "./scorecard";
import { matchTheme, THEMES, type ThemeDef } from "./themes";

/** Conservative generic profile for tickers outside the knowledge base. */
function genericKnowledge(ticker: string, agg?: TickerAggregate): TickerKnowledge {
  return {
    name: ticker,
    theme: "Uncatalogued — first-pass scan",
    layer: "Modules & subsystems",
    whatItConstrains:
      "Not yet established. Per the skill, the first question to answer is: " +
      "'what exactly does this company constrain?' — until that has a " +
      "one-sentence answer backed by evidence, this is a lead, not a thesis.",
    chainPosition:
      "Chain position unverified. Classify it as one of: controls the scarce " +
      "layer / supplies the scarce layer / benefits from the trend / weak " +
      "control / mainly a story.",
    scarceLayers: [],
    // No ratings: nobody has researched this name, and a number here would look
    // like a judgment. isScored() keeps the UI from showing a score.
    factors: {},
    factorNotes: {},
    penalties: {},
    marketMayMiss:
      "Unknown — the mention pattern is the only signal. Treat social posts as " +
      "lead generation (evidence ladder tier 4) and verify with primary sources.",
    evidence: [
      {
        claim: `Recurring mentions by the tracked account (${agg?.count ?? 0} tracked)`,
        source: "@aleabitoreddit timeline",
        strength: "social",
      },
    ],
    weakeners: [
      "The thesis may be entirely narrative — no primary evidence gathered yet",
      "Position in the value chain unconfirmed; could be a trend-beneficiary with no control",
    ],
    nextChecks: [
      "Pull the latest 10-K/annual report: segment revenue and customer concentration",
      "Identify the exact value-chain layer and its supplier count",
      "Find one primary evidence point (filing, order, contract) before ranking it",
    ],
  };
}

export function runSerenityAnalysis(
  ticker: string,
  agg?: TickerAggregate,
): SerenityAnalysis {
  const known = isCurated(ticker) ? KNOWLEDGE[ticker] : undefined;
  const k = known ?? genericKnowledge(ticker, agg);

  // The score deliberately ignores how often a name is mentioned: attention is
  // reported separately (signalScore) and must not leak into this one.
  const sc = scoreCard(k.factors, k.penalties, k.factorNotes);

  return {
    ticker,
    companyName: k.name,
    generatedAt: new Date().toISOString(),
    mode: "simulated",
    whatItConstrains: k.whatItConstrains,
    chainPosition: k.chainPosition,
    chain: buildChain(k.chain ?? "ai", k.layer, k.scarceLayers),
    scarceLayers: k.scarceLayers,
    ...sc,
    marketMayMiss: k.marketMayMiss,
    evidence: k.evidence,
    weakeners: k.weakeners,
    nextChecks: k.nextChecks,
  };
}

export function isCurated(ticker: string): boolean {
  return Object.prototype.hasOwnProperty.call(KNOWLEDGE, ticker);
}

/** Does this analysis carry a real bottleneck score? Built-in results for names
 *  outside the knowledge base are a research checklist, not a rating. */
export function isScored(a: Pick<SerenityAnalysis, "mode" | "ticker">): boolean {
  return a.mode === "ai" || isCurated(a.ticker);
}

/** Highest score first; names without a score always last. */
export function byScore(a: SerenityAnalysis, b: SerenityAnalysis): number {
  return Number(isScored(b)) - Number(isScored(a)) || b.finalScore - a.finalScore;
}

/* ------------------------------------------------------------------------- */
/* Free-form query handling (Analyze tab)                                    */
/* ------------------------------------------------------------------------- */

export interface ParsedQuery {
  kind: "ticker" | "comparison" | "theme";
  tickers: string[];
  raw: string;
}

const TICKER_TOKEN = /^\$?[A-Za-z]{1,5}$/;

/**
 * Classify a query per the skill's request router:
 * one ticker → single-company challenge; several → candidate comparison;
 * anything else → theme scan.
 *
 * Case must not decide the route: mobile keyboards auto-capitalize ("Intc")
 * and users type lowercase ("intc"). Rules, in order:
 *   1. Unambiguous ticker input (every token $-prefixed, ALL-CAPS, or a known
 *      symbol) → tickers.
 *   2. A matching curated theme keyword ("power", "hbm", "robotics") → theme.
 *   3. Otherwise, if every token is still ticker-shaped (1-5 letters), treat
 *      it as tickers regardless of case — "Intc" means $INTC, not a theme.
 *   4. Anything else → theme scan.
 */
export function parseQuery(raw: string): ParsedQuery {
  const trimmed = raw.trim();
  const tokens = trimmed.split(/[,\s]+/).filter(Boolean);
  const allTickerShaped =
    tokens.length > 0 && tokens.every((t) => TICKER_TOKEN.test(t));

  const asTickers = (): ParsedQuery => {
    const unique = [
      ...new Set(tokens.map((t) => t.replace(/^\$/, "").toUpperCase())),
    ];
    return {
      kind: unique.length === 1 ? "ticker" : "comparison",
      tickers: unique,
      raw: trimmed,
    };
  };

  // "AI CPO", "HBM" and "HPC" are ticker-shaped but name a theme. An acronym
  // that is itself a theme keyword wins unless the user typed a cashtag or a
  // company we know.
  const namesTheme =
    allTickerShaped &&
    tokens.every((t) => !t.startsWith("$") && !isCurated(t.toUpperCase())) &&
    tokens.some((t) => THEMES.some((d) => d.keywords.includes(t.toLowerCase())));
  if (namesTheme) return { kind: "theme", tickers: [], raw: trimmed };

  if (allTickerShaped) {
    const unambiguous = tokens.every(
      (t) =>
        t.startsWith("$") ||
        t === t.toUpperCase() ||
        isCurated(t.toUpperCase()),
    );
    if (unambiguous) return asTickers();
  }

  if (matchTheme(trimmed)) return { kind: "theme", tickers: [], raw: trimmed };

  if (allTickerShaped) return asTickers();

  return { kind: "theme", tickers: [], raw: trimmed };
}

export function runComparison(
  tickers: string[],
  aggs: Map<string, TickerAggregate>,
): ComparisonAnalysis {
  const ranked = tickers
    .map((t) => runSerenityAnalysis(t, aggs.get(t)))
    .sort(byScore);
  return {
    kind: "comparison",
    query: tickers.join(", "),
    generatedAt: new Date().toISOString(),
    ranked,
  };
}

function themeFromDef(
  def: ThemeDef,
  query: string,
  aggs: Map<string, TickerAggregate>,
): ThemeAnalysis {
  const priorities = def.candidates
    .map((c) => {
      const a = runSerenityAnalysis(c.ticker, aggs.get(c.ticker));
      return {
        ticker: c.ticker,
        name: a.companyName,
        role: c.role,
        whyRanked: c.whyRanked,
        score: a.finalScore,
        verdict: a.verdict,
      };
    })
    .sort((a, b) => b.score - a.score);

  return {
    kind: "theme",
    query,
    title: def.title,
    themeId: def.id,
    generatedAt: new Date().toISOString(),
    isInitialPass: true,
    systemChange: def.systemChange,
    layers: [...def.layers].sort((a, b) => b.scarcity - a.scarcity),
    priorities,
    popularButLower: def.popularButLower,
    evidencePaths: def.evidencePaths,
    risks: def.risks,
    nextChecks: def.nextChecks,
  };
}

/** Honest scaffold for themes outside the curated set. */
function genericTheme(query: string): ThemeAnalysis {
  return {
    kind: "theme",
    query,
    title: `Theme scan: ${query}`,
    generatedAt: new Date().toISOString(),
    isInitialPass: true,
    systemChange:
      "This theme is outside the app's curated coverage, so no ranked judgment is offered — per the skill, an unranked answer beats an invented one. The workflow below is what a full run (with live sources) would execute.",
    layers: [
      { name: "1. Translate the story into a system change", rationale: "What technical/economic change drives demand, and which physical constraint binds (power, bandwidth, yield, purity, cycle time…)?", scarcity: 0 },
      { name: "2. Map the value chain", rationale: "Demand → integrators → modules → chips → process/packaging → equipment → materials → infrastructure", scarcity: 0 },
      { name: "3. Find the scarce layer", rationale: "Low supplier count, long qualification, hard expansion, critical know-how, long lead times", scarcity: 0 },
      { name: "4. Build a 20+ company universe, then filter to 3-7", rationale: "Classify each: controls / supplies / benefits / weak control / story", scarcity: 0 },
    ],
    priorities: [],
    popularButLower: [
      { name: "Whatever the theme's most-mentioned stock is", why: "Popularity concentrates in the visible layer, which is rarely the scarce one — rank layers first" },
    ],
    evidencePaths: [
      "Primary first: filings, exchange documents, transcripts, orders, patents, project filings",
      "Reputable trade press as support; social posts as lead generation only",
    ],
    risks: [
      "Narrative without a scarce layer — the most common failure mode",
      "Valuation already pricing the story before evidence exists",
    ],
    nextChecks: [
      "Answer 'what exactly does each candidate constrain?' in one sentence",
      "Find two concrete evidence points per candidate, at least one primary",
      "State what would prove the idea wrong before sizing anything",
    ],
    note: "Add this theme to src/lib/serenity/themes.ts (or run the Claude-API analyzer) for a scored scan.",
  };
}

/** Entry point for the Analyze tab. */
export function runQuery(
  raw: string,
  aggs: Map<string, TickerAggregate>,
): AnalysisResult {
  const parsed = parseQuery(raw);
  if (parsed.kind === "ticker") {
    return runSerenityAnalysis(parsed.tickers[0], aggs.get(parsed.tickers[0]));
  }
  if (parsed.kind === "comparison") {
    return runComparison(parsed.tickers, aggs);
  }
  const def = matchTheme(parsed.raw);
  return def ? themeFromDef(def, parsed.raw, aggs) : genericTheme(parsed.raw);
}
