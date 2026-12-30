import { useState } from "react";
import { Button } from "@/components/ui/button";
import { daysSince, saveReview, type CaseId, type SimReview } from "@/lib/marketmind/review";
import { isoDay, dayLabel } from "@/lib/company/calendar";
import type { MarketMindReport } from "@/lib/marketmind/types";
import type { Quote } from "@/types";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export interface PriceMark {
  price: number;
  currency: string | null;
}

const CASES: { id: CaseId; zh: string; en: string }[] = [
  { id: "bull", zh: "乐观", en: "Bull" },
  { id: "base", zh: "中性", en: "Base" },
  { id: "bear", zh: "悲观", en: "Bear" },
  { id: "none", zh: "都不像", en: "None" },
];

export function SimReviewCard({
  report,
  mark,
  quote,
  review,
  onSaved,
}: {
  report: MarketMindReport;
  mark?: PriceMark;
  quote?: Quote;
  review?: SimReview;
  onSaved: (all: Record<string, SimReview>) => void;
}) {
  const { tx, lang } = useI18n();
  const [closest, setClosest] = useState<CaseId | null>(null);
  const [lesson, setLesson] = useState("");
  const age = daysSince(report.createdAt, Date.now());
  const s = report.synthesis;
  const move = mark && quote && mark.currency === quote.currency && mark.price > 0 ? ((quote.price - mark.price) / mark.price) * 100 : null;

  if (review) {
    const c = CASES.find((x) => x.id === review.closest);
    return (
      <div className="mb-5 rounded-xl bg-muted/50 p-4 text-[15px] leading-relaxed">
        <p className="font-medium">{tx(`${dayLabel(review.date, lang)} 复盘：最接近「${c?.zh}」`, `Reviewed ${dayLabel(review.date, lang)}: closest to ${c?.en.toLowerCase()}`)}</p>
        {review.lesson && <p className="mt-1 break-words">{review.lesson}</p>}
      </div>
    );
  }
  if (age < 30)
    return <p className="mb-5 text-[13px] text-muted-foreground">{tx(`${30 - age} 天后可以回来复盘，看哪种情景更接近事实。`, `Come back in ${30 - age} days to see which case came closest.`)}</p>;

  return (
    <div className="mb-5 rounded-xl border border-yellow-500/50 p-4">
      <h4 className="text-base font-semibold">{tx(`${age} 天过去了，哪种情景更接近？`, `${age} days on, which case came closest?`)}</h4>
      {move != null && (
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {tx(`股价从 ${mark!.price} 变为 ${quote!.price}（${move > 0 ? "+" : ""}${move.toFixed(1)}%）。涨跌有很多原因，请以条件是否出现来判断。`, `The price went from ${mark!.price} to ${quote!.price} (${move > 0 ? "+" : ""}${move.toFixed(1)}%). Prices move for many reasons, so judge by whether the conditions appeared.`)}
        </p>
      )}
      <dl className="mt-3 space-y-2 text-sm leading-relaxed">
        {(["bull", "base", "bear"] as const).map((k) => (
          <div key={k}>
            <dt className="inline font-medium">{CASES.find((x) => x.id === k)![lang]}{tx("：", ": ")}</dt>
            <dd className="inline text-foreground/85">{s[k].conditions.join(tx("；", "; ")) || s[k].narrative}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {CASES.map((c) => (
          <button key={c.id} onClick={() => setClosest(c.id)} aria-pressed={closest === c.id} className={cn("min-h-11 rounded-lg border text-sm", closest === c.id ? "border-accent bg-accent/10 font-medium" : "border-border")}>{c[lang]}</button>
        ))}
      </div>
      <textarea
        rows={2}
        value={lesson}
        onChange={(e) => setLesson(e.target.value)}
        aria-label={tx("这次学到什么", "What did you learn")}
        placeholder={tx("推演漏掉了什么？", "What did the simulation miss?")}
        className="mt-3 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-base placeholder:text-muted-foreground"
      />
      <Button className="mt-2 h-11 w-full" disabled={!closest} onClick={() => onSaved(saveReview(report.id, { date: isoDay(new Date()), closest: closest!, lesson: lesson.trim() }))}>
        {tx("记下复盘", "Save review")}
      </Button>
    </div>
  );
}
