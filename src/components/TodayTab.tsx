import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { ArrowRight, ChevronDown, Clock3, GraduationCap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MentionFeed } from "@/components/MentionFeed";
import { ScrapeButton } from "@/components/ScrapeButton";
import { StatCards } from "@/components/StatCards";
import { ThemeRadar } from "@/components/ThemeRadar";
import { ResultsCalendar, useUpcoming } from "@/components/ResultsCalendar";
import { TermBody } from "@/components/Term";
import { useNotes } from "@/hooks/useNotes";
import { useSimulationHistory } from "@/hooks/useSimulationHistory";
import { isoDay, lastResults } from "@/lib/company/calendar";
import { noteDue } from "@/lib/company/notes";
import { useFilings } from "@/lib/filingsContext";
import { loadReviews, reviewDue } from "@/lib/marketmind/review";
import { briefing, freshness, pickOfDay, rangeLabel } from "@/lib/insights/briefing";
import { buildPriorityBoard, latestPeriod } from "@/lib/insights/priorities";
import { GLOSSARY } from "@/lib/learn/glossary";
import { constraintOf } from "@/lib/serenity/localize";
import { useI18n } from "@/lib/i18n";
import type { MentionsData } from "@/types";

const Charts = lazy(() => import("@/components/DashboardCharts"));

interface TodayTabProps {
  data: MentionsData;
  refresh: () => Promise<void>;
  refreshing: boolean;
  onAnalyze: (query: string) => void;
  onTicker: (ticker: string) => void;
  onLearn: () => void;
  onCompanies: (view: "notes" | "dates") => void;
  onWhatIf: () => void;
}

export function TodayTab({ data, refresh, refreshing, onAnalyze, onTicker, onLearn, onCompanies, onWhatIf }: TodayTabProps) {
  const { lang, tx, t } = useI18n();
  const [now, setNow] = useState(() => new Date());
  const [showData, setShowData] = useState(false);

  // An installed app can stay open overnight; bring the date back on return.
  useEffect(() => {
    const tick = () => document.visibilityState === "visible" && setNow(new Date());
    document.addEventListener("visibilitychange", tick);
    return () => document.removeEventListener("visibilitychange", tick);
  }, []);

  const period = useMemo(() => latestPeriod(data, "weekly"), [data]);
  const board = useMemo(() => buildPriorityBoard(data, period), [data, period]);
  const lines = useMemo(() => (period ? briefing(period, board, lang) : []), [period, board, lang]);
  const fresh = freshness(data, now.getTime());
  const word = pickOfDay(GLOSSARY, now);
  const filings = useFilings();
  const { notes } = useNotes();
  const upcoming = useUpcoming();
  const notesDue = notes.filter((n) => noteDue(n, lastResults(n.ticker, filings), isoDay(now)));
  const { history: sims } = useSimulationHistory();
  const reviews = loadReviews();
  const simsDue = sims.filter((s) => reviewDue(s.createdAt, s.id in reviews, now.getTime())).length;
  const reads = [...board.priority, ...board.quiet].slice(0, 3);
  const h = now.getHours();
  const hello =
    h < 5 ? tx("夜深了", "Still up") : h < 12 ? tx("早上好", "Good morning") : h < 18 ? tx("下午好", "Good afternoon") : tx("晚上好", "Good evening");

  return (
    <div className="space-y-6">
      <section>
        <p className="text-sm text-muted-foreground">
          {hello}
          {tx("，今天是", ". It is ")}
          {now.toLocaleDateString(lang === "zh" ? "zh-CN" : "en-GB", { month: "long", day: "numeric", weekday: "long" })}
        </p>
        <h2 className="mt-1 text-[22px] font-semibold leading-snug tracking-tight">
          {tx("三十秒看懂最近一周", "The latest week in thirty seconds")}
        </h2>
        {period && (
          <>
            <div className="mt-3 max-w-[62ch] space-y-2.5 text-base leading-[1.75] text-foreground/90">
              {lines.map((l) => (
                <p key={l}>{l}</p>
              ))}
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
              {tx("依据", "Based on")} {rangeLabel(period, lang)}
              {tx(` 的 ${period.posts} 条帖子。`, `: ${period.posts} posts. `)}
              {period.thin && t("radar.thin")}
            </p>
          </>
        )}
        {fresh.stale ? (
          <p className="mt-2 flex items-start gap-2 text-[13px] leading-relaxed text-yellow-300">
            <Clock3 className="mt-1 h-3.5 w-3.5 shrink-0" />
            {fresh.daysSincePost == null
              ? tx("目前没有抓到任何帖子。", "No posts have been captured yet.")
              : tx(
                  `最新一条提到公司的帖子已是 ${fresh.daysSincePost} 天前，这份简报可能过时了。`,
                  `The newest post naming a company is ${fresh.daysSincePost} days old, so this may be out of date.`,
                )}
          </p>
        ) : null}
      </section>

      {(notesDue.length > 0 || simsDue > 0) && (
        <section className="rounded-xl border border-yellow-500/50 p-4">
          <h3 className="text-base font-semibold">{tx("该回来看看了", "Time to look back")}</h3>
          {notesDue.length > 0 && (
            <button onClick={() => onCompanies("notes")} className="flex min-h-11 w-full items-center justify-between gap-3 text-left text-[15px]">
              {tx(`你写过想法的 ${notesDue.map((n) => `$${n.ticker}`).join("、")} 可以对照了`, `Your notes on ${notesDue.map((n) => `$${n.ticker}`).join(", ")} are ready to compare`)}
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </button>
          )}
          {simsDue > 0 && (
            <button onClick={onWhatIf} className="flex min-h-11 w-full items-center justify-between gap-3 text-left text-[15px]">
              {tx(`${simsDue} 次推演满 30 天，可以复盘`, `${simsDue} simulation${simsDue > 1 ? "s are" : " is"} 30 days old and ready to review`)}
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </button>
          )}
        </section>
      )}

      {reads.length > 0 && (
        <section>
          <h3 className="mb-2 text-base font-semibold">{tx("想多了解一点，从这里开始", "Go a little deeper")}</h3>
          <ul className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border bg-card">
            {reads.map((r) => (
              <li key={r.ticker}>
                <button
                  onClick={() => onAnalyze(r.ticker)}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/40"
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-2">
                      <span className="font-semibold text-accent">${r.ticker}</span>
                      <span className="truncate text-[13px] text-muted-foreground">{r.companyName}</span>
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-sm leading-relaxed text-foreground/85">
                      {constraintOf(r.ticker, lang)}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {upcoming.length > 0 && (
        <section>
          <h3 className="mb-2 text-base font-semibold">{tx("接下来的财报", "Coming results")}</h3>
          <ResultsCalendar onAnalyze={onAnalyze} limit={3} />
          <button onClick={() => onCompanies("dates")} className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent hover:underline">
            {tx("看全部日期", "See all dates")}
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>
      )}

      <Card className="border-accent/30">
        <CardContent className="p-4 sm:p-5">
          <p className="text-[13px] font-medium text-accent">{tx("今天学一个词", "One idea for today")}</p>
          <h3 className="mb-2 mt-0.5 text-lg font-semibold">{word.name[lang]}</h3>
          <TermBody term={word} />
          <button
            onClick={onLearn}
            className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent hover:underline"
          >
            <GraduationCap className="h-4 w-4" />
            {tx("去学堂看更多", "More in Learn")}
          </button>
        </CardContent>
      </Card>

      <ThemeRadar data={data} onSelect={onAnalyze} />

      <section>
        <button
          onClick={() => setShowData((v) => !v)}
          aria-expanded={showData}
          className="flex min-h-12 w-full items-center justify-between rounded-xl border border-border bg-card px-4 text-left text-base font-semibold"
        >
          {tx("原始帖子与图表", "Posts and charts")}
          <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${showData ? "rotate-180" : ""}`} />
        </button>
        {showData && (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13px] text-muted-foreground">
                {t("dash.updated")}{" "}
                <time dateTime={data.updatedAt}>
                  {new Date(data.updatedAt).toLocaleString(lang === "zh" ? "zh-CN" : "en-GB", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                </time>
              </p>
              <ScrapeButton onReload={refresh} reloading={refreshing} />
            </div>
            <StatCards data={data} />
            <Suspense fallback={<Skeleton className="h-64" />}>
              <Charts data={data} onSelect={onTicker} />
            </Suspense>
            <MentionFeed mentions={data.mentions} />
            <p className="text-[13px] text-muted-foreground">{t("dash.trackingNote")}</p>
          </div>
        )}
      </section>
    </div>
  );
}
