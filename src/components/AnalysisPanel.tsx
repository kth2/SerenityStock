import { useState } from "react";
import { BookOpenCheck, Check, ChevronDown, ExternalLink, NotebookPen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { ReportedFigures, ReviewStamp } from "@/components/CompanyFacts";
import { NoteEditor } from "@/components/Notes";
import { Term } from "@/components/Term";
import { useNotes } from "@/hooks/useNotes";
import { dayLabel } from "@/lib/company/calendar";
import { useStoredSet } from "@/hooks/useStoredSet";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { isCurated, isScored } from "@/lib/serenity/engine";
import { localizeResult } from "@/lib/serenity/localize";
import {
  FACTOR_LABELS,
  FACTOR_PLAIN,
  FACTOR_PLAIN_ZH,
  FACTOR_ZH,
  PENALTY_LABELS,
  PENALTY_PLAIN,
  PENALTY_PLAIN_ZH,
  PENALTY_ZH,
  scorePlain,
} from "@/lib/serenity/scorecard";
import type { ApiAnalysis, ComparisonAnalysis, SerenityAnalysis, ThemeAnalysis } from "@/types";

const STRENGTH: Record<string, { variant: "default" | "accent" | "warning" | "bearish"; zh: string; en: string }> = {
  primary: { variant: "default", zh: "一手", en: "primary" },
  media: { variant: "accent", zh: "媒体", en: "media" },
  analysis: { variant: "accent", zh: "分析", en: "analysis" },
  social: { variant: "warning", zh: "社交", en: "social" },
  rumor: { variant: "bearish", zh: "传闻", en: "rumour" },
};

function Section({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return (
    <section>
      <h4 className="mb-2 text-base font-semibold">{title}</h4>
      {children}
    </section>
  );
}

/** Detail that is there when wanted and out of the way when not. */
function Fold({ title, hint, children }: { title: React.ReactNode; hint?: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-xl border border-border bg-background/40">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold">{title}</span>
          {hint && <span className="block text-[13px] text-muted-foreground">{hint}</span>}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-border/70 px-4 py-4">{children}</div>
    </details>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-outside list-disc space-y-2 pl-5 text-[15px] leading-relaxed marker:text-muted-foreground">
      {items.map((x) => (
        <li key={x} className="break-words">{x}</li>
      ))}
    </ul>
  );
}

/** Verification steps the reader can tick off; remembered in this browser. */
function Checklist({ id, items }: { id: string; items: string[] }) {
  const [done, toggle] = useStoredSet("serenity.checks.v1");
  return (
    <ul className="space-y-1">
      {items.map((x, i) => {
        const key = `${id}#${i}`;
        const on = done.has(key);
        return (
          <li key={x}>
            <button
              role="checkbox"
              aria-checked={on}
              onClick={() => toggle(key)}
              className="flex min-h-11 w-full items-start gap-3 rounded-lg py-2 text-left text-[15px] leading-relaxed"
            >
              <span
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border",
                  on ? "border-primary bg-primary text-background" : "border-muted-foreground/60",
                )}
              >
                {on && <Check className="h-3.5 w-3.5" />}
              </span>
              <span className={cn("min-w-0 break-words", on && "text-muted-foreground line-through")}>{x}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function scoreTone(score: number): string {
  if (score >= 70) return "text-bullish";
  if (score >= 55) return "text-accent";
  return "text-foreground/80";
}

export function StructuredAnalysis({ analysis: raw }: { analysis: SerenityAnalysis }) {
  const { lang, tx, t } = useI18n();
  const analysis = localizeResult(raw, lang);
  const scored = isScored(raw);
  const zh = lang === "zh";
  const factorName = (k: string) => (zh ? FACTOR_ZH[k] : FACTOR_LABELS[k]) ?? k;
  const penaltyName = (k: string) => (zh ? PENALTY_ZH[k] : PENALTY_LABELS[k]) ?? k;
  const strong = [...analysis.factors].sort((a, b) => b.rating - a.rating || b.weight - a.weight).slice(0, 2);
  const risks = analysis.penalties.filter((p) => p.rating > 0).sort((a, b) => b.rating - a.rating);
  const [noting, setNoting] = useState(false);
  const { notes } = useNotes();
  const noted = notes.some((n) => n.ticker === analysis.ticker);

  return (
    <div className="space-y-7">
      <header>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-2xl font-semibold tracking-tight">${analysis.ticker}</h3>
            {analysis.companyName !== analysis.ticker && (
              <p className="break-words text-sm text-muted-foreground">{analysis.companyName}</p>
            )}
          </div>
          {scored && (
            <div className="shrink-0 text-right">
              <div className={cn("text-4xl font-semibold leading-none tabular-nums tracking-tight", scoreTone(analysis.finalScore))}>
                {Math.round(analysis.finalScore)}
              </div>
              <div className="mt-1 text-[13px]">
                <Term id="score" className="text-muted-foreground">{tx("卡点评分／100", "Bottleneck score / 100")}</Term>
              </div>
            </div>
          )}
        </div>

        <p className="mt-4 text-[17px] leading-[1.7]">{analysis.whatItConstrains}</p>

        {scored ? (
          <p className="mt-3 rounded-xl bg-muted/50 px-4 py-3 text-[15px] leading-relaxed">
            <span className="font-semibold">{analysis.verdict}</span>
            {tx("。", ". ")}
            {scorePlain(analysis.finalScore, lang)}
            {zh ? "" : " "}
            {strong.length > 0 && tx(`最突出的是${strong.map((f) => factorName(f.key)).join("和")}`, `Strongest on ${strong.map((f) => factorName(f.key).toLowerCase()).join(" and ")}`)}
            {risks[0] ? tx(`，最该留意的是${penaltyName(risks[0].key)}。`, `; watch ${penaltyName(risks[0].key).toLowerCase()} most.`) : tx("。", ".")}
          </p>
        ) : (
          <p className="mt-3 rounded-xl bg-muted/50 px-4 py-3 text-[15px] leading-relaxed">
            {tx(
              "这家公司不在知识库里，所以没有评分：我们不想给你一个编出来的数字。下面是研究它的第一步。",
              "This company is not in the knowledge base, so there is no score. We would rather not show you a made-up number. Here is how to start researching it.",
            )}
          </p>
        )}
        {analysis.mode === "ai" && (
          <p className="mt-3 text-sm leading-relaxed text-yellow-300">
            {tx(
              `由 ${analysis.ai?.model ?? "AI 模型"} 根据自身知识写成，没有联网查证，也可能记错。请先核实再采用。`,
              `Written by ${analysis.ai?.model ?? "an AI model"} from its own knowledge without checking live sources, and it can be wrong. Verify before relying on it.`,
            )}
          </p>
        )}
        {analysis.mode !== "ai" && scored && <ReviewStamp ticker={analysis.ticker} />}
        <Button variant="outline" className="mt-4 h-11 w-full sm:w-auto" onClick={() => setNoting(true)}>
          <NotebookPen className="h-4 w-4" />
          {noted ? tx("看看我写的想法", "See my note") : tx("记下我的想法", "Note my view")}
        </Button>
        {noting && <NoteEditor ticker={analysis.ticker} suggestions={analysis.weakeners} onClose={() => setNoting(false)} />}
      </header>

      {isCurated(analysis.ticker) && <ReportedFigures ticker={analysis.ticker} />}

      <Section title={t("sec.marketMiss")}>
        <p className="max-w-[62ch] text-[15px] leading-[1.75]">{analysis.marketMayMiss}</p>
      </Section>

      <Section title={<Term id="falsify">{t("sec.weakeners")}</Term>}>
        <Bullets items={analysis.weakeners} />
      </Section>

      <Section title={tx("接下来自己查证", "Check it yourself")}>
        <Checklist id={analysis.ticker} items={analysis.nextChecks} />
        <a
          href={`https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${encodeURIComponent(analysis.ticker)}&owner=exclude&count=40`}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent hover:underline"
        >
          {tx("到 SEC 查找它的原始文件", "Look for its filings at the SEC")}
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </Section>

      <div className="space-y-3">
        <Fold title={tx("证据有多可靠", "How solid is the evidence")} hint={tx(`${analysis.evidence.length} 条，按可靠程度标注`, `${analysis.evidence.length} items, graded by reliability`)}>
          <p className="mb-3 text-sm text-muted-foreground">
            <Term id="evidence">{tx("从强到弱", "Strongest to weakest")}</Term>
            {tx("：一手、媒体、分析、社交、传闻。", ": primary, media, analysis, social, rumour.")}
          </p>
          <ul className="space-y-3">
            {analysis.evidence.map((e) => (
              <li key={e.claim} className="flex items-start gap-3 text-[15px]">
                <Badge variant={STRENGTH[e.strength]?.variant ?? "secondary"} className="mt-0.5 shrink-0">
                  {STRENGTH[e.strength]?.[lang] ?? e.strength}
                </Badge>
                <div className="min-w-0">
                  <p className="break-words leading-relaxed">{e.claim}</p>
                  <p className="break-words text-[13px] text-muted-foreground">
                    {e.url ? (
                      <a href={e.url} target="_blank" rel="noreferrer noopener" className="inline-flex min-h-8 items-center gap-1 text-accent underline-offset-4 hover:underline">
                        {e.source}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <>{e.source}{analysis.mode !== "ai" && scored && tx("（尚未附上原文）", " (document not linked yet)")}</>
                    )}
                    {e.asOf && <span className="ml-2">{tx("资料截至 ", "as of ")}{dayLabel(e.asOf, lang)}</span>}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Fold>

        <Fold title={tx("它在产业链的哪里", "Where it sits in the chain")} hint={scored ? undefined : tx("位置尚未核实", "Position not verified")}>
          <p className="mb-3 text-[15px] leading-relaxed">{analysis.chainPosition}</p>
          <ol className="space-y-2">
            {analysis.chain.map((layer) => {
              const mine = scored && layer.layer.includes("◀");
              return (
                <li
                  key={layer.layer}
                  className={cn("rounded-lg border px-3 py-2", mine ? "border-accent bg-accent/10" : "border-border/70")}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-medium">{layer.layer.replace(" ◀ company", "")}</span>
                    {mine && <Badge variant="accent">{tx("它在这里", "It is here")}</Badge>}
                    {layer.isScarce && <Badge>{tx("稀缺", "scarce")}</Badge>}
                  </div>
                  <p className="text-[13px] text-muted-foreground">{layer.role}</p>
                </li>
              );
            })}
          </ol>
        </Fold>

        {scored && (
          <Fold
            title={tx("分数怎么来的", "Where the score comes from")}
            hint={tx(
              `优势 ${analysis.rawFactorPoints} − 风险 ${analysis.penaltyPoints} = ${analysis.finalScore}`,
              `Strengths ${analysis.rawFactorPoints} − risks ${analysis.penaltyPoints} = ${analysis.finalScore}`,
            )}
          >
            <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {analysis.factors.map((f) => (
                <div key={f.key}>
                  <div className="flex items-baseline justify-between gap-2 text-[15px]">
                    <span className="font-medium">{factorName(f.key)}</span>
                    <span className="shrink-0 text-[13px] tabular-nums text-muted-foreground">{f.rating}/5</span>
                  </div>
                  <p className="mb-1.5 text-[13px] leading-relaxed text-muted-foreground">
                    {(zh ? FACTOR_PLAIN_ZH : FACTOR_PLAIN)[f.key]}
                    {f.note && <span className="block text-foreground/85">{f.note}</span>}
                  </p>
                  <Progress value={(f.rating / 5) * 100} />
                </div>
              ))}
            </div>
            {risks.length > 0 && (
              <ul className="mt-5 space-y-3 border-t border-border/70 pt-4">
                {risks.map((p) => (
                  <li key={p.key} className="flex items-start gap-3">
                    <span className="w-10 shrink-0 text-right text-[15px] font-medium tabular-nums text-bearish">−{p.points}</span>
                    <span className="min-w-0">
                      <span className="block text-[15px] font-medium">{penaltyName(p.key)}</span>
                      <span className="block text-[13px] text-muted-foreground">{(zh ? PENALTY_PLAIN_ZH : PENALTY_PLAIN)[p.key]}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Fold>
        )}
      </div>

      <p className="text-[13px] leading-relaxed text-muted-foreground">
        {analysis.mode !== "ai" && scored && tx("评分与文字是人工整理的判断，不会随新闻自动改变。", "The score and text are curated judgments and do not change with the news. ")}
        {t("disc.research")}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* Theme scan: layers before companies                                       */
/* ------------------------------------------------------------------------- */

const SCARCITY = [
  { zh: "充足", en: "ample", variant: "secondary" },
  { zh: "留意", en: "watch", variant: "outline" },
  { zh: "偏紧", en: "tight", variant: "accent" },
  { zh: "稀缺", en: "scarce", variant: "default" },
] as const;

export function ThemeAnalysisView({
  analysis: raw,
  onSelectTicker,
}: {
  analysis: ThemeAnalysis;
  onSelectTicker?: (ticker: string) => void;
}) {
  const { lang, tx, t } = useI18n();
  const analysis = localizeResult(raw, lang);
  const ranked = analysis.layers.some((l) => l.scarcity > 0);
  return (
    <div className="space-y-7">
      <header>
        <h3 className="break-words text-2xl font-semibold leading-snug tracking-tight">{analysis.title}</h3>
        <p className="mt-3 max-w-[62ch] text-[17px] leading-[1.7]">{analysis.systemChange}</p>
      </header>

      <Section title={ranked ? tx("最卡的在哪一层", "Which layer is tightest") : tx("研究步骤", "Steps to take")}>
        <ol className="space-y-2">
          {analysis.layers.map((layer, i) => (
            <li
              key={layer.name}
              className={cn("rounded-xl border px-4 py-3", layer.scarcity === 3 ? "border-primary/50 bg-primary/10" : "border-border/70")}
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-[15px] font-medium">
                  {ranked && <span className="mr-1.5 tabular-nums text-muted-foreground">{i + 1}</span>}
                  {layer.name}
                </span>
                {ranked && <Badge variant={SCARCITY[layer.scarcity].variant}>{SCARCITY[layer.scarcity][lang]}</Badge>}
              </div>
              <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{layer.rationale}</p>
            </li>
          ))}
        </ol>
      </Section>

      {analysis.priorities.length > 0 && (
        <Section title={tx("再看公司：先读哪几家", "Then the companies: what to read first")}>
          <ol className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border">
            {analysis.priorities.map((p) => (
              <li key={p.ticker}>
                <button
                  type="button"
                  disabled={!onSelectTicker}
                  onClick={() => onSelectTicker?.(p.ticker)}
                  className="w-full px-4 py-3 text-left transition-colors enabled:hover:bg-muted/40"
                >
                  <span className="flex items-baseline gap-2">
                    <span className="font-semibold text-accent">${p.ticker}</span>
                    <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{p.name}</span>
                    <span className="shrink-0 font-semibold tabular-nums">{Math.round(p.score)}</span>
                  </span>
                  <span className="mt-0.5 block text-sm leading-relaxed">
                    <span className="text-muted-foreground">{p.role}{tx("。", ". ")}</span>
                    {p.whyRanked}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {analysis.popularButLower.length > 0 && (
        <Section title={tx("很热门，但先放后面", "Popular, but lower on the list")}>
          <ul className="space-y-3">
            {analysis.popularButLower.map((p) => (
              <li key={p.name} className="text-[15px] leading-relaxed">
                <span className="font-medium">{p.name}</span>
                <span className="block text-sm text-muted-foreground">{p.why}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title={<Term id="falsify">{t("sec.themeWrong")}</Term>}>
        <Bullets items={analysis.risks} />
      </Section>

      <Section title={tx("接下来自己查证", "Check it yourself")}>
        <Checklist id={`theme:${raw.themeId ?? raw.title}`} items={analysis.nextChecks} />
      </Section>

      <Fold title={t("sec.evidencePaths")}>
        <Bullets items={analysis.evidencePaths} />
      </Fold>

      <p className="text-[13px] leading-relaxed text-muted-foreground">
        {analysis.ai
          ? tx("由 AI 根据自身知识写成，没有联网查证，请先核实再采用。", "Written by AI from its own knowledge without checking live sources. Verify before relying on it. ")
          : tx("这是未查实时资料的初步整理。", "An initial pass made without live sources. ")}
        {t("disc.research")}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* Candidate comparison                                                      */
/* ------------------------------------------------------------------------- */

export function ComparisonView({ analysis }: { analysis: ComparisonAnalysis }) {
  const { lang, tx } = useI18n();
  const [open, setOpen] = useState<string | null>(null);
  const shown = localizeResult(analysis, lang);
  return (
    <div className="space-y-4">
      <header>
        <h3 className="text-2xl font-semibold tracking-tight">{tx(`${analysis.ranked.length} 家公司并排看`, `${analysis.ranked.length} companies side by side`)}</h3>
        <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">
          {tx("按", "Ranked by ")}
          <Term id="score">{tx("卡点评分", "bottleneck score")}</Term>
          {tx("排序。点开看完整拆解。", ". Open one for the full breakdown.")}
        </p>
      </header>
      <ol className="space-y-3">
        {shown.ranked.map((a, i) => {
          const rawA = analysis.ranked[i];
          const scored = isScored(rawA);
          const expanded = open === a.ticker;
          return (
            <li key={a.ticker} className={cn("overflow-hidden rounded-xl border", expanded ? "border-accent/60" : "border-border")}>
              <button onClick={() => setOpen(expanded ? null : a.ticker)} aria-expanded={expanded} className="w-full px-4 py-3 text-left hover:bg-muted/30">
                <span className="flex items-center gap-2">
                  <span className="font-semibold text-accent">${a.ticker}</span>
                  <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
                    {a.companyName !== a.ticker ? a.companyName : ""}
                  </span>
                  <span className="shrink-0 text-lg font-semibold tabular-nums">
                    {scored ? Math.round(a.finalScore) : <span className="text-sm font-normal text-muted-foreground">{tx("未评分", "no score")}</span>}
                  </span>
                  <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", expanded && "rotate-180")} />
                </span>
                {!expanded && (
                  <>
                    {scored && <Progress value={a.finalScore} className="my-2" />}
                    <span className="block text-sm leading-relaxed text-foreground/85">{a.whatItConstrains}</span>
                  </>
                )}
              </button>
              {expanded && (
                <div className="border-t border-border/70 p-4">
                  <StructuredAnalysis analysis={rawA} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* Claude-API (markdown) analysis                                            */
/* ------------------------------------------------------------------------- */

/** Tiny markdown renderer (headings, bold, lists, paragraphs) — no deps. */
function renderMarkdown(md: string): React.ReactNode[] {
  const lines = md.split("\n");
  const out: React.ReactNode[] = [];
  let list: string[] = [];
  const flushList = (key: number) => {
    if (list.length) {
      out.push(
        <ul key={`ul-${key}`} className="mb-3 list-inside list-disc space-y-1 text-sm">
          {list.map((item, i) => (
            <li key={i}>{inline(item)}</li>
          ))}
        </ul>,
      );
      list = [];
    }
  };
  const inline = (s: string): React.ReactNode[] =>
    s.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith("**") && part.endsWith("**") ? (
        <strong key={i}>{part.slice(2, -2)}</strong>
      ) : (
        <span key={i}>{part}</span>
      ),
    );

  lines.forEach((line, i) => {
    const h = line.match(/^(#{1,4})\s+(.*)/);
    if (h) {
      flushList(i);
      const level = h[1].length;
      out.push(
        <h4
          key={i}
          className={cn(
            "mb-2 mt-4 font-semibold",
            level <= 2 ? "text-base" : "text-sm uppercase tracking-wide text-muted-foreground",
          )}
        >
          {inline(h[2])}
        </h4>,
      );
    } else if (/^\s*[-*]\s+/.test(line)) {
      list.push(line.replace(/^\s*[-*]\s+/, ""));
    } else if (line.trim() === "") {
      flushList(i);
    } else {
      flushList(i);
      out.push(
        <p key={i} className="mb-2 text-sm leading-relaxed">
          {inline(line)}
        </p>,
      );
    }
  });
  flushList(lines.length);
  return out;
}

export function ApiAnalysisView({ analysis }: { analysis: ApiAnalysis }) {
  const { t } = useI18n();
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge className="gap-1">
          <BookOpenCheck className="h-3 w-3" /> Claude API · Serenity Skill
        </Badge>
        <span className="text-xs text-muted-foreground">
          {analysis.model} · {new Date(analysis.generatedAt).toLocaleString()}
        </span>
      </div>
      <div className="break-words">{renderMarkdown(analysis.markdown)}</div>
      <p className="mt-4 border-t border-border/60 pt-3 text-xs text-muted-foreground">
        {t("disc.research")}
      </p>
    </div>
  );
}
