import { useState } from "react";
import { Check, ChevronDown, ExternalLink } from "lucide-react";
import { useStoredSet } from "@/hooks/useStoredSet";
import { dayLabel } from "@/lib/company/calendar";
import { CASES, CHECKED_ON, WALKTHROUGH } from "@/lib/learn/advanced";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const link = "inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-accent hover:underline";

export function FilingWalkthrough() {
  const { lang, tx } = useI18n();
  const w = WALKTHROUGH;
  const [done, toggle] = useStoredSet("serenity.walkthrough.v1");
  const [open, setOpen] = useState<string | null>(() => w.steps.find((s) => !done.has(s.id))?.id ?? null);
  return (
    <>
      <p className="max-w-[62ch] text-[15px] leading-relaxed text-muted-foreground">{w.intro[lang]}</p>
      <a href={w.url} target="_blank" rel="noreferrer noopener" className={cn(link, "mb-2 mt-1")}>
        {tx("打开 AAOI 的 10-Q 原文", "Open AAOI's 10-Q")}
        <ExternalLink className="h-3.5 w-3.5" />
      </a>
      <ol className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border bg-card">
        {w.steps.map((s, i) => {
          const on = open === s.id;
          return (
            <li key={s.id}>
              <button onClick={() => setOpen(on ? null : s.id)} aria-expanded={on} className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left">
                <span className="min-w-0 flex-1 text-[15px] font-medium">{s.title[lang]}</span>
                {done.has(s.id) && <Check className="h-4 w-4 text-primary" aria-label={tx("已读", "Read")} />}
                <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", on && "rotate-180")} />
              </button>
              {on && (
                <div className="space-y-3 px-4 pb-4 text-[15px] leading-[1.7]">
                  <p className="font-mono text-sm text-accent">{s.find[lang]}</p>
                  <p>{s.see[lang]}</p>
                  <p className="rounded-lg bg-muted/50 px-3 py-2.5">{s.think[lang]}</p>
                  <button
                    onClick={() => {
                      toggle(s.id, true);
                      setOpen(w.steps[i + 1]?.id ?? null);
                    }}
                    className="min-h-11 text-sm font-medium text-accent"
                  >
                    {i < w.steps.length - 1 ? tx("懂了，下一步", "Got it, next") : tx("完成", "Done")}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <div className="mt-4 rounded-xl border border-border p-4">
        <h3 className="text-[15px] font-semibold">{w.compare.title[lang]}</h3>
        <p className="mt-1 text-[15px] leading-[1.7]">{w.compare.body[lang]}</p>
        {w.compare.links.map((l) => (
          <a key={l.url} href={l.url} target="_blank" rel="noreferrer noopener" className={cn(link, "mr-5")}>{l.label[lang]}<ExternalLink className="h-3.5 w-3.5" /></a>
        ))}
      </div>
      <p className="mt-2 text-[13px] text-muted-foreground">{tx(`数字核实于 ${dayLabel(CHECKED_ON, lang)}。客户占比与应收金额另参考了公开的财报摘要。`, `Figures checked ${dayLabel(CHECKED_ON, lang)}. Customer shares and the receivable amount also draw on published summaries of the report.`)}</p>
    </>
  );
}

export function CaseStudies() {
  const { lang, tx } = useI18n();
  return (
    <div className="space-y-3">
      {CASES.map((c) => (
        <details key={c.id} className="group rounded-xl border border-border bg-card">
          <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
            <span className="flex-1">{c.title[lang]}</span>
            <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
          </summary>
          <div className="space-y-3 px-4 pb-4 text-[15px] leading-[1.7]">
            <p>{c.story[lang]}</p>
            <p><span className="text-muted-foreground">{tx("看漏了什么：", "What was missed: ")}</span>{c.missed[lang]}</p>
            <p className="rounded-lg bg-muted/50 px-3 py-2.5">{c.today[lang]}</p>
            {c.links.map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noreferrer noopener" className={cn(link, "mr-5")}>{l.label[lang]}<ExternalLink className="h-3.5 w-3.5" /></a>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
