// When a company next reports, and whether our notes on it have gone stale.
import type { FilingsData } from "@/types";
import type { Lang } from "@/lib/i18n";
import { KNOWLEDGE, PROFILE_WRITTEN } from "@/lib/serenity/knowledge";

const DAY = 86_400_000;
const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * DAY).toISOString().slice(0, 10);
export const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export interface NextResults {
  ticker: string;
  date: string;
  /** "pattern": same quarter last year. "rough": about 14 weeks after the last. */
  basis: "pattern" | "rough";
}

/** Always an estimate: neither source is the company's own announcement. */
export function nextResults(ticker: string, filings: FilingsData | null, today: string): NextResults | null {
  const f = filings?.companies?.[ticker];
  if (f?.nextResults && f.nextResults >= today) return { ticker, date: f.nextResults, basis: "pattern" };
  const last = f?.lastResults ?? KNOWLEDGE[ticker]?.lastResults;
  if (!last) return null;
  const rough = addDays(last, 98);
  return rough >= today ? { ticker, date: rough, basis: "rough" } : null;
}

export function resultsLabel(n: NextResults, lang: Lang): string {
  const [y, m, d] = n.date.split("-").map(Number);
  const zh = lang === "zh";
  if (n.basis === "rough") {
    const part = d <= 10 ? 0 : d <= 20 ? 1 : 2;
    return zh ? `约 ${y}年${m}月${["上旬", "中旬", "下旬"][part]}` : `about ${["early", "mid", "late"][part]} ${monthName(m)} ${y}`;
  }
  return zh ? `预计 ${m}月${d}日前后` : `around ${d} ${monthName(m)}`;
}
const monthName = (m: number) =>
  ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1];

export function lastResults(ticker: string, filings: FilingsData | null): string | null {
  return filings?.companies?.[ticker]?.lastResults ?? KNOWLEDGE[ticker]?.lastResults ?? null;
}

export interface Freshness {
  reviewed: string;
  /** Never checked against filings since it was written. */
  unchecked: boolean;
  /** A newer report has come out since the check, or a quarter has passed. */
  outdated: boolean;
}

export function profileFreshness(ticker: string, filings: FilingsData | null, today: string): Freshness | null {
  const k = KNOWLEDGE[ticker];
  if (!k) return null;
  const reviewed = k.reviewed ?? PROFILE_WRITTEN;
  const last = lastResults(ticker, filings);
  return {
    reviewed,
    unchecked: !k.reviewed,
    outdated: (last != null && last > reviewed) || today > addDays(reviewed, 100),
  };
}

export function dayLabel(iso: string, lang: Lang): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return lang === "zh" ? `${y}年${m}月${d}日` : `${d} ${monthName(m)} ${y}`;
}
