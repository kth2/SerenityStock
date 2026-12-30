import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowRight, Loader2, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ApiAnalysisView,
  ComparisonView,
  StructuredAnalysis,
  ThemeAnalysisView,
} from "@/components/AnalysisPanel";
import { useAnalysisHistory } from "@/hooks/useAnalysisHistory";
import { analyzeQuery, wouldUseAi } from "@/lib/serenity/analyze";
import { aiConfigured } from "@/lib/serenity/ai";
import { useAiConfig } from "@/hooks/useAiConfig";
import { labelOf } from "@/lib/serenity/localize";
import { humanMessage } from "@/lib/messages";
import { PriceChip } from "@/components/Signals";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { AnalysesData, AnalysisResult, MentionsData, QuotesData, TickerAggregate } from "@/types";

const STARTERS: { q: string; label?: string; zh: string; en: string }[] = [
  { q: "NVDA", zh: "英伟达这么强，还会被谁卡住？", en: "NVIDIA dominates, so what holds it back?" },
  { q: "data center power", label: "数据中心电力", zh: "AI 数据中心为什么缺电？", en: "Why are AI data centres short of power?" },
  { q: "WULF, CIFR, IREN", zh: "比特币矿场转做 AI，三家有什么不同？", en: "Three bitcoin miners turning to AI: how do they differ?" },
  { q: "AI CPO", label: "光互连／CPO", zh: "GPU 之间为什么要改用光来连接？", en: "Why connect GPUs with light?" },
  { q: "robotics", label: "机器人", zh: "人形机器人最难买到的零件是什么？", en: "Which robot part is hardest to get?" },
];

const KIND_KEY: Record<string, string> = {
  ticker: "kind.ticker",
  comparison: "kind.comparison",
  theme: "kind.theme",
};

interface AnalyzeTabProps {
  data: MentionsData | null;
  analyses: AnalysesData | null;
  quotes: QuotesData | null;
  /** A query sent here from another tab; `n` changes on every request. */
  request: { query: string; n: number } | null;
  onOpenAiSettings: () => void;
}

export function AnalyzeTab({ data, analyses, quotes, request, onOpenAiSettings }: AnalyzeTabProps) {
  const { t, tx, lang } = useI18n();
  const [query, setQuery] = useState("");
  const [running, setRunning] = useState(false);
  const [current, setCurrent] = useState<{ query: string; result: AnalysisResult } | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const aiConfig = useAiConfig();
  const { history, save, remove, clear } = useAnalysisHistory();
  const abortRef = useRef<AbortController | null>(null);

  const aiOn = aiConfigured(aiConfig);

  const aggs = useMemo(() => {
    const m = new Map<string, TickerAggregate>();
    for (const t of data?.tickers ?? []) m.set(t.ticker, t);
    return m;
  }, [data]);

  async function analyze(raw: string) {
    const q = raw.trim();
    if (!q) return;
    window.scrollTo({ top: 0 });
    setRunning(true);
    setCurrent(null);
    setWarning(null);
    setQuery(q);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const outcome = await analyzeQuery(q, aggs, aiConfig, controller.signal, lang);
      if (controller.signal.aborted) return;
      setCurrent({ query: q, result: outcome.result });
      setWarning(outcome.warning ?? null);
      save(q, outcome.result);
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setWarning(err instanceof Error ? err.message : "Analysis failed.");
    } finally {
      if (abortRef.current === controller) {
        setRunning(false);
        abortRef.current = null;
      }
    }
  }

  function cancel() {
    abortRef.current?.abort();
    abortRef.current = null;
    setRunning(false);
  }

  const handled = useRef(0);
  useEffect(() => {
    if (!request || handled.current === request.n) return;
    handled.current = request.n;
    analyze(request.query);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per request
  }, [request]);

  // Prefer a precomputed Claude-API analysis for single tickers when available.
  const apiAnalysis =
    current?.result.kind !== "theme" && current?.result.kind !== "comparison"
      ? analyses?.analyses?.[(current?.result as { ticker?: string })?.ticker ?? ""]
      : undefined;

  const quote = quotes?.quotes?.[(current?.result as { ticker?: string } | undefined)?.ticker ?? ""];

  // Nudge to enable AI when the current query landed on a generic fallback.
  const showAiNudge = !aiOn && current != null && wouldUseAi(current.query);

  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-3 text-[22px] font-semibold leading-snug tracking-tight">{t("analyze.title")}</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            (document.activeElement as HTMLElement | null)?.blur();
            analyze(query);
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("analyze.placeholder")}
              aria-label={t("analyze.title")}
              autoCapitalize="none"
              autoCorrect="off"
              enterKeyHint="search"
              spellCheck={false}
              className="h-12 w-full rounded-lg border border-border bg-card pl-10 pr-3 text-base placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
          </div>
          {running && aiOn ? (
            <Button type="button" size="lg" variant="outline" onClick={cancel}>
              <X className="h-4 w-4" /> {t("scrape.cancel")}
            </Button>
          ) : (
            <Button type="submit" size="lg" disabled={running || !query.trim()}>
              {t("analyze.button")}
            </Button>
          )}
        </form>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t("analyze.desc")}</p>
      </section>

      <div role="status" aria-live="polite">
        {running && (
          <p className="flex items-center gap-2 text-[15px] text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            {aiOn ? tx("正在研究，通常需要十几秒…", "Researching. This usually takes a few seconds…") : t("analyze.running")}
          </p>
        )}
        {warning && (
          <p className="flex items-start gap-2 rounded-xl border border-yellow-500/40 bg-yellow-500/10 px-4 py-3 text-sm leading-relaxed text-yellow-200">
            <AlertTriangle className="mt-1 h-4 w-4 shrink-0" />
            <span className="min-w-0 break-words">{humanMessage(warning, lang)}</span>
          </p>
        )}
      </div>

      {current ? (
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="-mt-1 mb-3 flex items-center gap-2">
              <span className="min-w-0 truncate text-[13px] text-muted-foreground">
                {t(KIND_KEY[current.result.kind ?? "ticker"])}
              </span>
              {quote && <PriceChip quote={quote} />}
              <button
                onClick={() => setCurrent(null)}
                className="-mr-2 ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
                aria-label={tx("关闭结果", "Close result")}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {showAiNudge && (
              <p className="mb-5 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm leading-relaxed">
                {tx("想要完整的研究结果？", "Want a full write-up? ")}
                <button onClick={onOpenAiSettings} className="font-medium text-accent underline underline-offset-4">
                  {t("analyze.aiNudgeCta")}
                </button>
                {tx("，它会替你研究内置名单以外的内容。", " and it will research names outside the built-in list.")}
              </p>
            )}

            {current.result.kind === "theme" ? (
              <ThemeAnalysisView analysis={current.result} onSelectTicker={analyze} />
            ) : current.result.kind === "comparison" ? (
              <ComparisonView analysis={current.result} />
            ) : apiAnalysis ? (
              <ApiAnalysisView analysis={apiAnalysis} />
            ) : (
              <StructuredAnalysis analysis={current.result} />
            )}
          </CardContent>
        </Card>
      ) : (
        !running && (
          <section>
            <p className="mb-3 text-[15px] text-muted-foreground">{t("analyze.empty")}</p>
            <ul className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border bg-card">
              {STARTERS.map((s) => (
                <li key={s.q}>
                  <button onClick={() => analyze(s.q)} className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/40">
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-medium leading-snug">{tx(s.zh, s.en)}</span>
                      <span className="block text-[13px] text-muted-foreground">{tx(s.label ?? s.q, s.q)}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )
      )}

      {history.length > 0 && (
        <section>
          <div className="mb-2 flex min-h-11 items-center justify-between">
            <h3 className="text-base font-semibold">{tx("之前看过的", "Looked at before")}</h3>
            <button
              onClick={() => (confirmClear ? (clear(), setConfirmClear(false)) : setConfirmClear(true))}
              onBlur={() => setConfirmClear(false)}
              className={cn("min-h-11 px-2 text-sm", confirmClear ? "text-bearish" : "text-muted-foreground hover:text-foreground")}
            >
              {confirmClear ? tx("确定全部清除？", "Clear everything?") : t("history.clear")}
            </button>
          </div>
          <ul className="divide-y divide-border/70 rounded-xl border border-border">
            {(showAll ? history : history.slice(0, 5)).map((h) => (
              <li key={h.id} className="flex items-center">
                <button
                  onClick={() => {
                    cancel();
                    // Built-in answers are recomputed so an old visit cannot
                    // show a profile we have since corrected. AI answers cost a
                    // call and are kept as they were.
                    if (!wouldUseAi(h.query)) return void analyze(h.query);
                    setQuery(h.query);
                    setWarning(null);
                    setCurrent({ query: h.query, result: h.result });
                    window.scrollTo({ top: 0 });
                  }}
                  className="min-h-14 min-w-0 flex-1 px-4 py-2.5 text-left"
                >
                  <span className="block truncate text-[15px]">{labelOf(h.result, lang)}</span>
                  <span className="block text-[13px] text-muted-foreground">
                    {t(KIND_KEY[h.kind])}{tx("，", ", ")}
                    {new Date(h.createdAt).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-GB", { month: "short", day: "numeric" })}
                  </span>
                </button>
                <button
                  onClick={() => remove(h.id)}
                  className="flex h-12 w-12 shrink-0 items-center justify-center text-muted-foreground hover:text-bearish"
                  aria-label={tx(`删除 ${labelOf(h.result, lang)}`, `Delete ${labelOf(h.result, lang)}`)}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
          {history.length > 5 && !showAll && (
            <Button variant="ghost" className="mt-1 h-11 w-full" onClick={() => setShowAll(true)}>
              {tx(`显示全部 ${history.length} 条`, `Show all ${history.length}`)}
            </Button>
          )}
        </section>
      )}
    </div>
  );
}
