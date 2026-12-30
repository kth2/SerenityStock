import { useMemo } from "react";
import { useFilings } from "@/lib/filingsContext";
import { isoDay, nextResults, resultsLabel, type NextResults } from "@/lib/company/calendar";
import { useNotes } from "@/hooks/useNotes";
import { KNOWLEDGE } from "@/lib/serenity/knowledge";
import { KNOWLEDGE_ZH } from "@/lib/serenity/knowledge.zh";
import { useI18n } from "@/lib/i18n";

export function useUpcoming(): NextResults[] {
  const filings = useFilings();
  return useMemo(() => {
    const today = isoDay(new Date());
    return Object.keys(KNOWLEDGE)
      .map((t) => nextResults(t, filings, today))
      .filter((x): x is NextResults => x != null)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [filings]);
}

export function ResultsCalendar({ onAnalyze, limit }: { onAnalyze: (t: string) => void; limit?: number }) {
  const { tx, lang } = useI18n();
  const all = useUpcoming();
  const { notes } = useNotes();
  const watched = new Set(notes.map((n) => n.ticker));
  const list = limit ? all.slice(0, limit) : all;
  const missing = Object.keys(KNOWLEDGE).length - all.length;
  if (!list.length) return null;
  return (
    <>
      <ol className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border bg-card">
        {list.map((n) => {
          const watch = (lang === "zh" ? KNOWLEDGE_ZH[n.ticker]?.next : KNOWLEDGE[n.ticker].nextChecks) ?? [];
          return (
            <li key={n.ticker}>
              <button onClick={() => onAnalyze(n.ticker)} className="w-full px-4 py-3 text-left hover:bg-muted/40">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold text-accent">
                    ${n.ticker}
                    {watched.has(n.ticker) && <span className="ml-2 text-[13px] font-normal text-muted-foreground">{tx("有笔记", "noted")}</span>}
                  </span>
                  <span className="text-[13px] text-muted-foreground">{resultsLabel(n, lang)}</span>
                </span>
                <span className="mt-1 block text-sm leading-relaxed">
                  <span className="text-muted-foreground">{tx("看这个：", "Look for: ")}</span>
                  {watch.slice(0, limit ? 1 : 2).join(tx("；", "; "))}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
        {tx("日期按以往发布节奏估算，以公司公告为准。", "Dates are estimated from past timing. The company's own notice decides.")}
        {!limit && missing > 0 && tx(`另有 ${missing} 家还没有可用的日期资料。`, ` ${missing} more companies have no date information yet.`)}
      </p>
    </>
  );
}
