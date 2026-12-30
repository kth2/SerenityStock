import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Microscope, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { PriceChip, SentimentBadge, SignalBadge } from "@/components/Signals";
import { Term } from "@/components/Term";
import { NotesList } from "@/components/Notes";
import { ResultsCalendar } from "@/components/ResultsCalendar";
import { useNotes } from "@/hooks/useNotes";
import { isoDay, lastResults } from "@/lib/company/calendar";
import { noteDue } from "@/lib/company/notes";
import { useFilings } from "@/lib/filingsContext";
import { isCurated } from "@/lib/serenity/engine";
import { constraintOf } from "@/lib/serenity/localize";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { MentionsData, QuotesData } from "@/types";

const Sparkline = lazy(() => import("@/components/Charts").then((m) => ({ default: m.TickerSparkline })));

type SortKey = "signal" | "mentions";
const PAGE = 20;

interface TickerTableProps {
  data: MentionsData;
  quotes: QuotesData | null;
  selected: string | null;
  onSelect: (ticker: string | null) => void;
  onAnalyze: (ticker: string) => void;
  initialView?: "talk" | "notes" | "dates";
}

type View = "talk" | "notes" | "dates";

/** Three ways to follow companies: what is discussed, my notes, results dates. */
export function CompaniesTab(props: TickerTableProps) {
  const { tx } = useI18n();
  const filings = useFilings();
  const { notes } = useNotes();
  const today = isoDay(new Date());
  const due = notes.filter((n) => noteDue(n, lastResults(n.ticker, filings), today)).length;
  const [view, setView] = useState<View>(props.initialView ?? "talk");
  useEffect(() => {
    if (props.selected) setView("talk");
  }, [props.selected]);
  const views: { id: View; label: string }[] = [
    { id: "talk", label: tx("被提到的", "Discussed") },
    { id: "notes", label: due ? tx(`我的笔记（${due}）`, `My notes (${due})`) : tx("我的笔记", "My notes") },
    { id: "dates", label: tx("财报日历", "Results") },
  ];
  return (
    <div>
      <div role="group" aria-label={tx("个股页面", "Company views")} className="mb-5 grid grid-cols-3 rounded-lg bg-muted/60 p-1 text-sm">
        {views.map((v) => (
          <button key={v.id} onClick={() => setView(v.id)} aria-pressed={view === v.id} className={cn("min-h-10 rounded-md px-1 font-medium", view === v.id ? "bg-background text-foreground" : "text-muted-foreground")}>
            {v.label}
          </button>
        ))}
      </div>
      {view === "talk" && <TickerTable {...props} />}
      {view === "notes" && (
        <>
          <h2 className="text-[22px] font-semibold leading-snug tracking-tight">{tx("我的观察笔记", "My watch notes")}</h2>
          <p className="mb-4 mt-1 text-[15px] leading-relaxed text-muted-foreground">{tx("先写下理由和认错条件，财报后再回来对照。", "Write your reason and what would prove it wrong, then compare after results.")}</p>
          <NotesList onAnalyze={props.onAnalyze} />
        </>
      )}
      {view === "dates" && (
        <>
          <h2 className="text-[22px] font-semibold leading-snug tracking-tight">{tx("接下来的财报", "Coming results")}</h2>
          <p className="mb-4 mt-1 text-[15px] leading-relaxed text-muted-foreground">{tx("每家只看一两件事，比看完整份财报更有用。", "One or two things to look for beats reading everything.")}</p>
          <ResultsCalendar onAnalyze={props.onAnalyze} />
        </>
      )}
    </div>
  );
}

function TickerTable({ data, quotes, selected, onSelect, onAnalyze }: TickerTableProps) {
  const { t, tx, lang } = useI18n();
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("signal");
  const [limit, setLimit] = useState(PAGE);
  const listRef = useRef<HTMLUListElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toUpperCase().replace(/^\$/, "");
    const base = q ? data.tickers.filter((x) => x.ticker.includes(q)) : [...data.tickers];
    return base.sort((a, b) =>
      sortBy === "signal" ? (b.signalScore ?? -1) - (a.signalScore ?? -1) || b.count - a.count : b.count - a.count,
    );
  }, [data, query, sortBy]);

  // Make sure a ticker opened from elsewhere is on the page, then bring it into view.
  const at = selected ? filtered.findIndex((x) => x.ticker === selected) : -1;
  const shown = filtered.slice(0, Math.max(limit, at + 1));
  useEffect(() => {
    if (!selected) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    listRef.current
      ?.querySelector(`[data-ticker="${selected}"]`)
      ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
  }, [selected]);

  return (
    <div>
      <h2 className="text-[22px] font-semibold leading-snug tracking-tight">{tx("被提到的公司", "Companies being discussed")}</h2>
      <p className="mb-4 mt-1 text-[15px] leading-relaxed text-muted-foreground">
        {tx(`共 ${data.tickers.length} 家。彩色数字是`, `${data.tickers.length} in all. The coloured number is `)}
        <Term id="signal">{tx("关注度", "attention")}</Term>
        {tx("，代表声量，不代表好坏。", ": how loud, not how good.")}
      </p>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tx("搜索股票代码", "Search tickers")}
            aria-label={tx("搜索股票代码", "Search tickers")}
            className="pl-9"
          />
        </div>
        <div className="grid grid-cols-2 rounded-lg bg-muted/60 p-1 text-sm" role="group" aria-label={t("sort.label")}>
          {(["signal", "mentions"] as SortKey[]).map((k) => (
            <button
              key={k}
              onClick={() => setSortBy(k)}
              aria-pressed={sortBy === k}
              className={cn("min-h-9 rounded-md px-4 font-medium", sortBy === k ? "bg-background text-foreground" : "text-muted-foreground")}
            >
              {k === "signal" ? tx("按关注度", "By attention") : tx("按次数", "By mentions")}
            </button>
          ))}
        </div>
      </div>

      <ul ref={listRef} className="space-y-2">
        {shown.map((x) => {
          const open = selected === x.ticker;
          const line = constraintOf(x.ticker, lang);
          const posts = open ? data.mentions.filter((m) => m.ticker === x.ticker).slice(0, 3) : [];
          return (
            <li key={x.ticker} data-ticker={x.ticker} className={cn("overflow-hidden rounded-xl border bg-card", open ? "border-accent/60" : "border-border")}>
              <button onClick={() => onSelect(open ? null : x.ticker)} aria-expanded={open} className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left">
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">${x.ticker}</span>
                    <PriceChip quote={quotes?.quotes?.[x.ticker]} />
                    {isCurated(x.ticker) && <Badge variant="secondary">{tx("已研究", "researched")}</Badge>}
                  </span>
                  <span className="mt-0.5 block text-[13px] text-muted-foreground">
                    {tx(`提到 ${x.count} 次，最近 ${x.lastSeen.slice(5, 10)}`, `${x.count} mentions, last ${x.lastSeen.slice(5, 10)}`)}
                  </span>
                </span>
                <SignalBadge score={x.signalScore} band={x.signalBand} />
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
              </button>

              {open && (
                <div className="space-y-5 border-t border-border/70 p-4">
                  {line && <p className="text-[15px] leading-relaxed">{line}</p>}
                  <Button className="h-11 w-full gap-2 sm:w-auto" onClick={() => onAnalyze(x.ticker)}>
                    <Microscope className="h-4 w-4" />
                    {isCurated(x.ticker) ? tx("看完整拆解", "See the full breakdown") : tx("开始研究它", "Start researching it")}
                  </Button>
                  <div>
                    <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold">
                      {tx("什么时候被提到", "When it was mentioned")}
                      <SentimentBadge label={x.sentimentLabel} />
                    </h4>
                    <Suspense fallback={<Skeleton className="h-[120px]" />}>
                      <Sparkline history={x.history} />
                    </Suspense>
                  </div>
                  <div>
                    <h4 className="mb-2 text-sm font-semibold">{tx("最近几条帖子", "Recent posts")}</h4>
                    <ul className="space-y-3">
                      {posts.map((m) => (
                        <li key={m.tweetId} className="text-sm leading-relaxed text-foreground/85">
                          <a href={m.url} target="_blank" rel="noreferrer noopener" className="mr-2 text-[13px] text-accent hover:underline">
                            {m.createdAt.slice(5, 10)}
                          </a>
                          <span className="break-words">{m.text.length > 180 ? `${m.text.slice(0, 180)}…` : m.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {shown.length < filtered.length && (
        <Button variant="outline" className="mt-4 h-11 w-full" onClick={() => setLimit((n) => n + PAGE)}>
          {tx(`再看 ${Math.min(PAGE, filtered.length - shown.length)} 家`, `Show ${Math.min(PAGE, filtered.length - shown.length)} more`)}
        </Button>
      )}
      {filtered.length === 0 && (
        <div className="py-8 text-center">
          <p className="mb-3 text-[15px] text-muted-foreground">{tx(`最近没有人提到“${query}”。`, `Nobody has mentioned “${query}” lately.`)}</p>
          <Button variant="outline" className="h-11" onClick={() => onAnalyze(query)}>
            {tx("仍然去分析它", "Analyze it anyway")}
          </Button>
        </div>
      )}
    </div>
  );
}
