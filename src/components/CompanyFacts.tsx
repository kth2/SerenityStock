import { ExternalLink } from "lucide-react";
import { useFilings } from "@/lib/filingsContext";
import { dayLabel, isoDay, nextResults, profileFreshness, resultsLabel } from "@/lib/company/calendar";
import { Term } from "@/components/Term";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const money = (v: number, currency: string, zh: boolean) => {
  const a = Math.abs(v);
  const sign = v < 0 ? "−" : "";
  if (zh) return `${sign}${a >= 1e8 ? `${trim(a / 1e8)} 亿` : `${trim(a / 1e4)} 万`}${currency === "USD" ? "美元" : ` ${currency}`}`;
  return `${sign}${currency === "USD" ? "$" : `${currency} `}${a >= 1e9 ? `${trim(a / 1e9)}B` : `${trim(a / 1e6)}M`}`;
};
const trim = (n: number) => (n >= 100 ? Math.round(n).toLocaleString("en-US") : n.toFixed(1));
const signed = (n: number) => `${n > 0 ? "+" : ""}${n}%`;

/** How old our reading of this company is, stated before anything else. */
export function ReviewStamp({ ticker }: { ticker: string }) {
  const { lang, tx } = useI18n();
  const f = profileFreshness(ticker, useFilings(), isoDay(new Date()));
  if (!f) return null;
  const warn = f.unchecked || f.outdated;
  return (
    <p className={cn("mt-3 text-[13px] leading-relaxed", warn ? "text-yellow-300" : "text-muted-foreground")}>
      {f.unchecked
        ? tx(`这份档案写于 ${dayLabel(f.reviewed, lang)}，还没有对照最新财报复核，内容可能过时。`, `Written ${dayLabel(f.reviewed, lang)} and not yet checked against the latest results. It may be out of date.`)
        : f.outdated
          ? tx(`上次核实是 ${dayLabel(f.reviewed, lang)}，之后已有新财报或超过一季，请先看最新文件。`, `Last checked ${dayLabel(f.reviewed, lang)}. There are newer results or a quarter has passed, so read the latest filing first.`)
          : tx(`内容核实于 ${dayLabel(f.reviewed, lang)}，出处见下方证据。`, `Checked on ${dayLabel(f.reviewed, lang)}. Sources are in the evidence below.`)}
    </p>
  );
}

/** Figures straight from the SEC, each with its period and document. */
export function ReportedFigures({ ticker }: { ticker: string }) {
  const { lang, tx } = useI18n();
  const filings = useFilings();
  const c = filings?.companies?.[ticker];
  const next = nextResults(ticker, filings, isoDay(new Date()));
  const zh = lang === "zh";
  const g = c?.figures;
  const rows: { k: string; label: React.ReactNode; value: string; note: string; end: string }[] = [];
  if (g?.revenue)
    rows.push({
      k: "rev",
      label: g.revenue.span === "quarter" ? tx("单季收入", "Quarterly revenue") : tx("全年收入", "Annual revenue"),
      value: money(g.revenue.value, g.currency, zh),
      note: g.revenue.yoy != null ? tx(`比去年同期 ${signed(g.revenue.yoy)}`, `${signed(g.revenue.yoy)} on a year earlier`) : "",
      end: g.revenue.end,
    });
  if (g?.grossMargin)
    rows.push({ k: "gm", label: tx("毛利率", "Gross margin"), value: `${g.grossMargin.value}%`, note: g.grossMargin.prior != null ? tx(`去年同期 ${g.grossMargin.prior}%`, `${g.grossMargin.prior}% a year earlier`) : "", end: g.grossMargin.end });
  if (g?.shares?.yoy != null)
    rows.push({ k: "sh", label: <Term id="dilution">{tx("稀释后股数", "Diluted shares")}</Term>, value: signed(g.shares.yoy), note: tx("比去年同期", "on a year earlier"), end: g.shares.end });
  if (g?.rpo)
    rows.push({ k: "rpo", label: <Term id="backlog">{tx("已签约、待交付", "Contracted, not yet delivered")}</Term>, value: money(g.rpo.value, g.currency, zh), note: g.rpo.yoy != null ? tx(`比去年同期 ${signed(g.rpo.yoy)}`, `${signed(g.rpo.yoy)} on a year earlier`) : "", end: g.rpo.end });
  if (g?.capex)
    rows.push({ k: "cx", label: tx("全年资本开支", "Annual capital spending"), value: money(g.capex.value, g.currency, zh), note: "", end: g.capex.end });
  const docs = [c?.quarterly, c?.annual].filter((x) => x != null);
  if (!rows.length && !docs.length && !next) return null;
  return (
    <section>
      <h4 className="mb-2 text-base font-semibold">{rows.length ? tx("财报里的数字", "What the filings say") : tx("财报", "Results")}</h4>
      {rows.length > 0 && (
        <dl className="divide-y divide-border/70 rounded-xl border border-border">
          {rows.map((r) => (
            <div key={r.k} className="flex items-baseline justify-between gap-4 px-4 py-2.5">
              <dt className="text-[15px]">
                {r.label}
                <span className="block text-[13px] text-muted-foreground">{tx("截至", "to")} {dayLabel(r.end, lang)}</span>
              </dt>
              <dd className="shrink-0 text-right">
                <span className="text-[15px] font-semibold tabular-nums">{r.value}</span>
                {r.note && <span className="block text-[13px] tabular-nums text-muted-foreground">{r.note}</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {docs.map((d) => (
        <a key={d.url} href={d.url} target="_blank" rel="noreferrer noopener" className="mr-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-accent hover:underline">
          {d.form} {tx("原文，", "filed ")}{dayLabel(d.filed, lang)}
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      ))}
      {next && (
        <p className="mt-1 text-sm text-muted-foreground">
          {tx("下次财报：", "Next results: ")}
          {resultsLabel(next, lang)}
          {tx("（按以往节奏估算，以公司公告为准）", " (estimated from past timing; the company's notice decides)")}
        </p>
      )}
    </section>
  );
}
