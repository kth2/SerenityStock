// Shared text-processing helpers for the data pipeline:
// $TICKER extraction and lexicon-based sentiment scoring.

// Cashtag-shaped strings that are almost never real tickers in casual text.
const TICKER_BLACKLIST = new Set([
  "A", "I", "AI", "IT", "US", "USA", "EU", "UK", "CEO", "CFO", "IPO", "ETF",
  "GDP", "EPS", "PE", "YOY", "QOQ", "ATH", "IMO", "DD", "FYI", "PS", "OK",
  "LOL", "WTF", "HODL", "YOLO", "FOMO", "EV", "TAM", "CAGR", "GAAP", "M&A",
]);

const TICKER_RE = /\$([A-Za-z]{1,5})(?:\.[A-Za-z]{1,2})?\b/g;

// trackserenity appends live quote cards to a post's text, e.g.
// "… $COHR $COHR COHR $252.40 $0.40 (+0.16%) … Open on X". They always start
// with a doubled cashtag and run to the end. They are site furniture, not the
// author's words, so they must not count as mentions, sentiment or themes.
const QUOTE_CARD_RE = /\$([A-Za-z]{1,6}) \$\1\b[\s\S]*$/i;
const POST_PREFIX_RE = /^\s*Serenity\s+@\w+\s+\d{4}-\d{2}-\d{2}(?:\s+\d{1,2}:\d{2})?\s*/i;

/** The author's own words: quote cards and the site's header prefix removed.
 *  Returns "" when a scraped "post" was nothing but quote cards. */
export function authoredText(text) {
  const raw = text ?? "";
  // Only strip a card block that the site actually closed ("Open on X"), so a
  // post that merely repeats a cashtag keeps its words.
  const body = /Open on X\s*$/i.test(raw) ? raw.replace(QUOTE_CARD_RE, "") : raw;
  return body.replace(POST_PREFIX_RE, "").replace(/\s*Open on X\s*$/i, "").trim();
}

/** Match a keyword at the start of a word; short ones must be whole words, so
 *  "ban" no longer fires on "bandwidth" nor "nic" on "electronics". */
export function keywordRegex(keyword, flags = "i") {
  const k = keyword.trim();
  const esc = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  const head = /^\w/.test(k) ? "(?<![A-Za-z0-9])" : "";
  const tail = k.length <= 4 && /\w$/.test(k) ? "(?:s|es)?(?![A-Za-z0-9])" : "";
  return new RegExp(head + esc + tail, flags);
}

/** Extract unique uppercase tickers from a tweet's text. */
export function extractTickers(text) {
  const out = new Set();
  for (const match of text.matchAll(TICKER_RE)) {
    const t = match[1].toUpperCase();
    if (!TICKER_BLACKLIST.has(t)) out.add(t);
  }
  return [...out];
}

// Small finance-flavoured sentiment lexicon. Deliberately simple — this is a
// first-pass signal; the deep view comes from the Serenity Skill analysis.
const POSITIVE = {
  bullish: 2, buy: 1, long: 1, upside: 2, undervalued: 2, cheap: 1, growth: 1,
  beat: 2, beats: 2, strong: 1, surge: 2, ramp: 1, ramping: 1, expanding: 1,
  winner: 2, wins: 1, moat: 2, scarce: 1, scarcity: 2, bottleneck: 1,
  chokepoint: 1, "sold out": 2, backlog: 1, record: 1, accelerating: 2,
  breakout: 1, opportunity: 1, conviction: 2, love: 1, great: 1, best: 1,
  mispriced: 1, asymmetric: 2, constrained: 1, tight: 1, pricing: 1,
  monopoly: 2, oligopoly: 1, irreplaceable: 2, critical: 1,
};
const NEGATIVE = {
  bearish: -2, sell: -1, short: -1, overvalued: -2, expensive: -1, miss: -2,
  missed: -2, weak: -1, crash: -2, dump: -2, decline: -1, dilution: -2,
  risk: -1, risky: -1, avoid: -2, loser: -2, hype: -1, bubble: -2, fraud: -3,
  crowded: -1, priced: -1, saturation: -1, oversupply: -2, glut: -2,
  cancelled: -2, delay: -1, delayed: -1, downgrade: -1, warning: -1,
  disappointing: -2, cut: -1, wrong: -1,
};

/**
 * Score sentiment of a text in [-1, 1] with a label.
 * Multi-word keys are matched as substrings; single words on word boundaries.
 */
export function scoreSentiment(text) {
  const lower = text.toLowerCase();
  let score = 0;
  let hits = 0;
  for (const [lex, weight] of [
    ...Object.entries(POSITIVE),
    ...Object.entries(NEGATIVE),
  ]) {
    const re = lex.includes(" ")
      ? new RegExp(lex.replace(/ /g, "\\s+"), "g")
      : new RegExp(`\\b${lex}\\b`, "g");
    const count = (lower.match(re) ?? []).length;
    if (count > 0) {
      score += weight * count;
      hits += count;
    }
  }
  const normalized = hits === 0 ? 0 : Math.max(-1, Math.min(1, score / (hits * 2)));
  const label =
    normalized > 0.15 ? "bullish" : normalized < -0.15 ? "bearish" : "neutral";
  return { score: Number(normalized.toFixed(3)), label };
}

export function dayKey(iso) {
  return iso.slice(0, 10);
}
