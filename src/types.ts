// Shared data-model types. These mirror the JSON produced by scripts/process.mjs
// and scripts/analyze.mjs.

export type SentimentLabel = "bullish" | "bearish" | "neutral";

export interface TweetStats {
  replies: number;
  reposts: number;
  likes: number;
  views: number;
}

export interface Mention {
  tweetId: string;
  ticker: string;
  text: string;
  createdAt: string;
  url: string;
  stats: TweetStats;
  sentiment: { score: number; label: SentimentLabel };
}

export interface TickerHistoryPoint {
  date: string;
  count: number;
  avgSentiment: number;
}

export type SignalBand = "high" | "constructive" | "mixed" | "weak";

export interface TickerAggregate {
  ticker: string;
  count: number;
  firstSeen: string;
  lastSeen: string;
  avgSentiment: number;
  sentimentLabel: SentimentLabel;
  engagement: number;
  /** Deterministic social-signal score 0-100 (haskaomni port). Optional so
   *  older data files without it still parse. */
  signalScore?: number;
  signalBand?: SignalBand;
  signalComponents?: Record<string, number>;
  history: TickerHistoryPoint[];
}

/** Indicative price quote for one ticker (public/data/quotes.json). */
export interface Quote {
  price: number;
  changePct: number | null;
  currency: string | null;
  asOf: string | null;
  source: string;
}

export interface QuotesData {
  updatedAt: string;
  quotes: Record<string, Quote>;
}

export interface FilingRef {
  form: string;
  filed: string;
  period: string | null;
  url: string;
}
export interface CompanyFilings {
  ticker: string;
  name: string | null;
  annual: FilingRef | null;
  quarterly: FilingRef | null;
  lastResults: string | null;
  /** Estimated from the same quarter a year earlier. */
  nextResults: string | null;
  checked: string;
  figures: {
    currency: string;
    revenue: { value: number; end: string; span: "quarter" | "year"; yoy: number | null } | null;
    grossMargin: { value: number; end: string; prior: number | null } | null;
    shares: { value: number; end: string; yoy: number | null } | null;
    rpo: { value: number; end: string; yoy: number | null } | null;
    capex: { value: number; end: string; span: "year" } | null;
  } | null;
}
/** public/data/filings.json, written by scripts/filings.mjs. */
export interface FilingsData {
  updatedAt: string;
  companies: Record<string, CompanyFilings>;
}

export interface Digest {
  date: string | null;
  window: { from: string | null; to: string | null };
  totalMentions: number;
  topTickers: { ticker: string; count: number }[];
  newTickers: string[];
}


/* ------------------------- Periodic theme digests ------------------------ */

export type ThemeTrend = "rising" | "cooling" | "steady" | "new" | "thin";

export interface ThemeSlice {
  id: string;
  title: string;
  posts: number;
  share: number;      // 0-1 share of theme hits this period
  prevPosts: number;
  deltaShare: number; // change in share vs the previous period
  trend: ThemeTrend;
}

export interface PeriodTicker {
  ticker: string;
  count: number;
  themes: string[];
}

export interface PeriodDigest {
  key: string;          // "2026-W35" or "2026-08"
  from: string | null;
  to: string | null;
  posts: number;
  mentions: number;
  unclassified: number;
  /** Too few posts to read much into — the UI must say so. */
  thin: boolean;
  themes: ThemeSlice[];
  topTickers: PeriodTicker[];
  newTickers: string[];
}

export interface PeriodDigests {
  minSample: number;
  weekly: PeriodDigest[];   // oldest → newest
  monthly: PeriodDigest[];
}

export interface MentionsData {
  updatedAt: string;
  isSample: boolean;
  handle: string;
  totalTweets: number;
  totalMentions: number;
  mentions: Mention[];
  tickers: TickerAggregate[];
  digest: Digest;
  /** Weekly/monthly theme rollups; optional so older data files still parse. */
  periods?: PeriodDigests;
}

/** Precomputed Claude-API analysis stored in analyses.json (optional). */
export interface ApiAnalysis {
  ticker: string;
  generatedAt: string;
  engine: "claude-api";
  model: string;
  markdown: string;
}

export interface AnalysesData {
  updatedAt: string;
  analyses: Record<string, ApiAnalysis>;
}

/* ------------------------- Serenity Skill engine output ------------------ */

export interface ChainLayer {
  layer: string;
  role: string;
  isScarce: boolean;
}

export interface FactorScore {
  key: string;
  label: string;
  rating: number; // 0-5
  weight: number;
  points: number;
  note: string;
}

export interface PenaltyScore {
  key: string;
  label: string;
  rating: number; // 0-5
  points: number;
}

export interface EvidenceItem {
  claim: string;
  source: string;
  /** Period or day the source describes (ISO date). */
  asOf?: string;
  /** The document itself, when we have checked it. */
  url?: string;
  strength: "primary" | "media" | "analysis" | "social" | "rumor";
}

export interface ThemeLayer {
  name: string;
  rationale: string;
  scarcity: 0 | 1 | 2 | 3; // 3 = tightest
}

export interface ThemePriority {
  ticker: string;
  name: string;
  role: string; // controls / supplies / benefits / story
  whyRanked: string;
  score: number;
  verdict: string;
}

/** Theme-scan output (SKILL.md "theme scan" mode: layers before companies). */
export interface ThemeAnalysis {
  kind: "theme";
  query: string;
  title: string;
  /** Set for built-in themes; keys the Chinese edition. */
  themeId?: string;
  generatedAt: string;
  isInitialPass: boolean; // no live tools → always labeled per the skill
  systemChange: string;
  layers: ThemeLayer[]; // ranked, scarcest first
  priorities: ThemePriority[]; // ranked candidates
  popularButLower: { name: string; why: string }[];
  evidencePaths: string[];
  risks: string[];
  nextChecks: string[];
  note?: string;
  ai?: AiMeta;
}

/** Candidate-comparison output (SKILL.md "candidate comparison" mode). */
export interface ComparisonAnalysis {
  kind: "comparison";
  query: string;
  generatedAt: string;
  ranked: SerenityAnalysis[]; // sorted by finalScore desc
}

export type AnalysisResult =
  | (SerenityAnalysis & { kind?: "ticker" })
  | ComparisonAnalysis
  | ThemeAnalysis;

/** Entry persisted to localStorage for the history list. */
export interface StoredAnalysis {
  id: string;
  query: string;
  kind: "ticker" | "comparison" | "theme";
  label: string;
  createdAt: string;
  result: AnalysisResult;
}

/** Attribution for analyses generated by a user-configured LLM (BYOK). */
export interface AiMeta {
  provider: string; // free-text label of the endpoint/protocol used
  model: string;
}

export interface SerenityAnalysis {
  ticker: string;
  companyName: string;
  generatedAt: string;
  mode: "simulated" | "ai";
  ai?: AiMeta;
  whatItConstrains: string;
  chainPosition: string;
  chain: ChainLayer[];
  scarceLayers: string[];
  factors: FactorScore[];
  penalties: PenaltyScore[];
  rawFactorPoints: number;
  penaltyPoints: number;
  finalScore: number;
  verdict: string;
  marketMayMiss: string;
  evidence: EvidenceItem[];
  weakeners: string[];
  nextChecks: string[];
}
