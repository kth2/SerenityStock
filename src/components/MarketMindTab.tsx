import { useMemo, useRef, useState } from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { SimReviewCard } from "@/components/SimReviewCard";
import { MarketMindReportView } from "@/components/MarketMindReport";
import { useSimulationHistory } from "@/hooks/useSimulationHistory";
import { LocalMarketMindEngine, TARGET_CALLS } from "@/lib/marketmind/engine";
import type { MarketMindReport, SimulationProgress } from "@/lib/marketmind/types";
import { loadReviews, reviewDue, tally } from "@/lib/marketmind/review";
import { aiConfigured } from "@/lib/serenity/ai";
import { useAiConfig } from "@/hooks/useAiConfig";
import { humanMessage } from "@/lib/messages";
import { useI18n } from "@/lib/i18n";
import type { MentionsData, QuotesData, TickerAggregate } from "@/types";

const PHASE_ZH: Partial<Record<SimulationProgress["phase"], string>> = {
  serenity: "先弄清楚情况…",
  stage1: "六类参与者正在各自反应…",
  aggregate1: "整理第一轮的看法…",
  stage2: "他们看到了彼此的反应，正在调整…",
  aggregate2: "整理第二轮的看法…",
  synthesis: "正在写情景报告…",
};

const VOICES = [
  { id: "retail", zh: "容易被故事打动，也容易在下跌时慌张。", en: "Moved by stories, and by fear when prices fall." },
  { id: "momentum", zh: "只看价格趋势，涨就跟，破位就走。", en: "Follows the price trend and leaves when it breaks." },
  { id: "value", zh: "在意价格是否低于价值，愿意等很久。", en: "Cares whether price is below value, and will wait." },
  { id: "short", zh: "专找故事里的漏洞，靠下跌获利。", en: "Hunts for holes in the story and profits from falls." },
  { id: "institution", zh: "资金大、进出慢，看重风险与流动性。", en: "Large and slow-moving, focused on risk and liquidity." },
  { id: "options", zh: "不赌方向，但对冲动作会放大波动。", en: "Not betting on direction, but hedging can amplify moves." },
];

interface MarketMindTabProps {
  data: MentionsData | null;
  quotes: QuotesData | null;
  onOpenAiSettings: () => void;
}

export function MarketMindTab({ data, quotes, onOpenAiSettings }: MarketMindTabProps) {
  const { t, tx, lang } = useI18n();
  const [query, setQuery] = useState("");
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<SimulationProgress | null>(null);
  const [report, setReport] = useState<MarketMindReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const aiConfig = useAiConfig();
  const { history, save, remove } = useSimulationHistory();
  const abortRef = useRef<AbortController | null>(null);

  const aggs = useMemo(() => {
    const m = new Map<string, TickerAggregate>();
    for (const tk of data?.tickers ?? []) m.set(tk.ticker, tk);
    return m;
  }, [data]);

  const aiOn = aiConfigured(aiConfig);

  const priceOf = (r: MarketMindReport) =>
    r.serenity.kind === "theme" || r.serenity.kind === "comparison" ? undefined : quotes?.quotes?.[r.serenity.ticker];
  const [reviews, setReviews] = useState(loadReviews);
  const done = tally(history.map((h) => reviews[h.id]).filter(Boolean));
  const doneCount = done.bull + done.base + done.bear + done.none;

  async function run(raw: string) {
    const q = raw.trim();
    if (!q || running) return;
    if (!aiOn) {
      setError(t("mm.needsAi"));
      return;
    }
    setRunning(true);
    setError(null);
    setReport(null);
    setQuery(q);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const engine = new LocalMarketMindEngine({ config: aiConfig, aggs });
    try {
      const result = await engine.run(
        { query: q, lang },
        { signal: controller.signal, onProgress: setProgress },
      );
      if (controller.signal.aborted) return;
      setReport(result);
      const q0 = priceOf(result);
      save(result, q0 ? { price: q0.price, currency: q0.currency } : undefined);
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Simulation failed.");
    } finally {
      if (abortRef.current === controller) {
        setRunning(false);
        setProgress(null);
        abortRef.current = null;
      }
    }
  }

  const used = progress?.budget.totalCalls ?? 0;

  return (
    <div className="min-w-0 space-y-6">
      <section>
        <h2 className="text-[22px] font-semibold leading-snug tracking-tight">{tx("如果这是真的，市场会怎么反应？", "If this is true, how might the market react?")}</h2>
        <p className="mb-4 mt-1 max-w-[62ch] text-[15px] leading-relaxed text-muted-foreground">{t("mm.desc")}</p>

        {!aiOn && (
          <div className="mb-4 rounded-xl border border-accent/40 bg-accent/10 p-4">
            <p className="text-[15px] leading-relaxed">{t("mm.needsAi")}</p>
            <Button className="mt-3 h-11" onClick={onOpenAiSettings}>{tx("连接 AI 模型", "Connect an AI model")}</Button>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(query);
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("mm.placeholder")}
            aria-label={tx("公司或主题", "Company or theme")}
            autoCapitalize="none"
            spellCheck={false}
            className="h-12 w-full min-w-0 rounded-lg border border-border bg-card px-3.5 text-base placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
          {running ? (
            <Button type="button" size="lg" variant="outline" onClick={() => abortRef.current?.abort()} className="shrink-0">
              <X className="h-4 w-4" /> {t("mm.cancel")}
            </Button>
          ) : (
            <Button type="submit" size="lg" disabled={!query.trim() || !aiOn} className="shrink-0">
              {t("mm.run")}
            </Button>
          )}
        </form>
      </section>

      <div role="status" aria-live="polite">
        {running && progress && (
          <Card>
            <CardContent className="p-4 sm:p-4">
              <p className="mb-2 text-[15px]">{tx(PHASE_ZH[progress.phase] ?? progress.label, progress.label)}</p>
              <Progress value={progress.percent} />
              <p className="mt-2 text-[13px] text-muted-foreground">
                {tx(`已调用 AI ${used} 次，通常约 ${TARGET_CALLS} 次。可以先去看别的页面，结果会留着。`, `${used} AI calls so far, usually about ${TARGET_CALLS}. You can look at other tabs; the result will wait here.`)}
              </p>
            </CardContent>
          </Card>
        )}
        {error && (
          <p className="flex items-start gap-2 rounded-xl border border-bearish/40 bg-bearish/10 px-4 py-3 text-sm leading-relaxed">
            <AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-bearish" />
            <span className="min-w-0 break-words">{humanMessage(error, lang)}</span>
          </p>
        )}
      </div>

      {report ? (
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="-mt-1 mb-3 flex items-center gap-2">
              <span className="min-w-0 break-words text-[13px] text-muted-foreground">{report.query}</span>
              <button
                onClick={() => setReport(null)}
                className="-mr-2 ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
                aria-label={tx("关闭报告", "Close report")}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SimReviewCard
              key={report.id}
              report={report}
              mark={history.find((h) => h.id === report.id)?.mark}
              quote={priceOf(report)}
              review={reviews[report.id]}
              onSaved={setReviews}
            />
            <MarketMindReportView report={report} />
          </CardContent>
        </Card>
      ) : (
        !running && (
          <section>
            <h3 className="mb-3 text-base font-semibold">{tx("你会听到这六种声音", "Six voices you will hear")}</h3>
            <dl className="divide-y divide-border/70 rounded-xl border border-border bg-card">
              {VOICES.map((v) => (
                <div key={v.id} className="px-4 py-3">
                  <dt className="text-[15px] font-medium">{t(`mm.agent.${v.id}`)}</dt>
                  <dd className="text-sm leading-relaxed text-muted-foreground">{tx(v.zh, v.en)}</dd>
                </div>
              ))}
            </dl>
          </section>
        )
      )}

      {history.length > 0 && (
        <section>
          <h3 className="mb-2 text-base font-semibold">{t("mm.history")}</h3>
          {doneCount > 0 && (
            <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
              {tx(
                `复盘过 ${doneCount} 次：最接近乐观 ${done.bull} 次，中性 ${done.base} 次，悲观 ${done.bear} 次，都不像 ${done.none} 次。${doneCount < 5 ? "次数还少，先别下结论。" : ""}`,
                `${doneCount} reviewed: closest to bull ${done.bull}, base ${done.base}, bear ${done.bear}, none ${done.none}. ${doneCount < 5 ? "Too few to conclude anything yet." : ""}`,
              )}
            </p>
          )}
          <ul className="divide-y divide-border/70 rounded-xl border border-border">
            {history.map((h) => (
              <li key={h.id} className="flex items-center">
                <button
                  onClick={() => {
                    setQuery(h.query);
                    setError(null);
                    setReport(h.report);
                    window.scrollTo({ top: 0 });
                  }}
                  className="min-h-14 min-w-0 flex-1 px-4 py-2.5 text-left"
                >
                  <span className="block truncate text-[15px]">{h.query}</span>
                  <span className="block text-[13px] text-muted-foreground">
                    {new Date(h.createdAt).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-GB", { month: "short", day: "numeric" })}
                    {reviewDue(h.createdAt, h.id in reviews, Date.now()) && <span className="text-yellow-300">{tx("，可以复盘了", ", ready to review")}</span>}
                    {h.id in reviews && tx("，已复盘", ", reviewed")}
                  </span>
                </button>
                <button
                  onClick={() => remove(h.id)}
                  className="flex h-12 w-12 shrink-0 items-center justify-center text-muted-foreground hover:text-bearish"
                  aria-label={tx(`删除 ${h.query}`, `Delete ${h.query}`)}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-[13px] leading-relaxed text-muted-foreground">{t("mm.disclaimer")}</p>
    </div>
  );
}
