// The plain-language opening of the Today tab. Pure functions over the same
// data the charts use: no model, no guessing, and it says so when data is thin.

import type { MentionsData, PeriodDigest } from "@/types";
import type { Lang } from "@/lib/i18n";
import { themeTitle } from "@/lib/serenity/localize";
import type { PriorityBoard } from "./priorities";

const DAY = 86_400_000;

export interface Freshness {
  /** Whole days since the newest post that was actually captured. */
  daysSincePost: number | null;
  stale: boolean;
}

export function freshness(data: MentionsData, now = Date.now()): Freshness {
  const last = data.mentions.reduce((m, x) => (x.createdAt > m ? x.createdAt : m), "");
  const t = Date.parse(last);
  if (!Number.isFinite(t)) return { daysSincePost: null, stale: true };
  const days = Math.max(0, Math.floor((now - t) / DAY));
  return { daysSincePost: days, stale: days > 7 };
}

const md = (iso: string | null, lang: Lang) => {
  if (!iso) return "";
  const [, m, d] = iso.slice(0, 10).split("-").map(Number);
  return lang === "zh" ? `${m}月${d}日` : `${d}/${m}`;
};
export const rangeLabel = (p: PeriodDigest, lang: Lang) =>
  p.from === p.to ? md(p.from, lang) : `${md(p.from, lang)} – ${md(p.to, lang)}`;

/** Two or three sentences a person could read aloud. */
export function briefing(period: PeriodDigest, board: PriorityBoard, lang: Lang): string[] {
  const zh = lang === "zh";
  const active = period.themes.filter((t) => t.posts > 0);
  const out: string[] = [];
  const classified = period.posts - period.unclassified;

  if (active.length === 0) {
    out.push(zh ? "这段时间的帖子没有集中在任何一个供应链主题上。" : "Posts in this period did not cluster around any supply-chain theme.");
  } else {
    const [a, b] = active;
    const an = themeTitle(a.id, a.title, lang);
    const second = b ? themeTitle(b.id, b.title, lang) : null;
    out.push(
      zh
        ? `谈得最多的是「${an}」，${classified} 条能归类的帖子里有 ${a.posts} 条提到${second ? `；其次是「${second}」，${b.posts} 条` : ""}。`
        : `The most discussed theme was ${an}, in ${a.posts} of ${classified} posts that could be classified${second ? `, followed by ${second} with ${b.posts}` : ""}.`,
    );
  }

  const good = board.priority[0] ?? board.quiet[0];
  const hot = board.crowded[0];
  if (good && hot) {
    out.push(
      zh
        ? `被提到的公司里，$${good.ticker} 的卡点评分较高（${Math.round(good.bottleneckScore)} 分），值得先读；$${hot.ticker} 声量不小，但卡点只有 ${Math.round(hot.bottleneckScore)} 分，先别被热度带着走。`
        : `Among the names mentioned, $${good.ticker} has the stronger bottleneck score (${Math.round(good.bottleneckScore)}) and is worth reading first. $${hot.ticker} is loud but scores only ${Math.round(hot.bottleneckScore)}, so be careful with the noise.`,
    );
  } else if (good) {
    out.push(
      zh
        ? `被提到的公司里，$${good.ticker} 的卡点评分较高（${Math.round(good.bottleneckScore)} 分），值得先读。`
        : `Among the names mentioned, $${good.ticker} has the strongest bottleneck score (${Math.round(good.bottleneckScore)}) and is worth reading first.`,
    );
  }
  if (board.needsResearch.length) {
    const names = board.needsResearch.slice(0, 3).map((r) => `$${r.ticker}`).join(zh ? "、" : ", ");
    out.push(
      zh
        ? `${names}${board.needsResearch.length > 3 ? " 等" : " "}还没有研究过，所以没有卡点评分。`
        : `${names}${board.needsResearch.length > 3 ? " and others" : ""} have not been researched, so they carry no bottleneck score.`,
    );
  }
  return out;
}

/** Same item all day, a different one tomorrow (local date). */
export function pickOfDay<T>(items: T[], now = new Date()): T {
  const n = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY);
  return items[n % items.length];
}
