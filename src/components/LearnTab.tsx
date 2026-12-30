import { useMemo, useState } from "react";
import { ArrowRight, Check, ChevronDown, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CaseStudies, FilingWalkthrough } from "@/components/AdvancedLessons";
import { Term, TermBody } from "@/components/Term";
import { useStoredSet } from "@/hooks/useStoredSet";
import { GLOSSARY, type TermGroup } from "@/lib/learn/glossary";
import { LESSONS, type Lesson } from "@/lib/learn/lessons";
import { runSerenityAnalysis } from "@/lib/serenity/engine";
import { buildChain, KNOWLEDGE } from "@/lib/serenity/knowledge";
import { layerName } from "@/lib/serenity/localize";
import { FACTOR_LABELS, FACTOR_WEIGHTS, FACTOR_ZH } from "@/lib/serenity/scorecard";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

function LessonCard({
  lesson,
  index,
  done,
  open,
  onOpen,
  onDone,
  onTry,
}: {
  lesson: Lesson;
  index: number;
  done: boolean;
  open: boolean;
  onOpen: () => void;
  onDone: () => void;
  onTry: (q: string) => void;
}) {
  const { lang, tx } = useI18n();
  const [revealed, setRevealed] = useState(false);
  return (
    <li>
      <button onClick={onOpen} aria-expanded={open} className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left">
        <span
          className={cn(
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold tabular-nums",
            done ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground",
          )}
        >
          {done ? <Check className="h-4 w-4" aria-label={tx("已读", "Read")} /> : index + 1}
        </span>
        <span className="min-w-0 flex-1 text-[15px] font-medium leading-snug">{lesson.title[lang]}</span>
        <span className="shrink-0 text-[13px] text-muted-foreground">
          {lesson.minutes} {tx("分钟", "min")}
        </span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="px-4 pb-5 sm:pl-14">
          <div className="max-w-[62ch] space-y-3 text-base leading-[1.75] text-foreground/90">
            {lesson.body[lang].map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="mt-4 rounded-xl bg-muted/50 p-4">
            <p className="text-[13px] font-medium text-accent">{tx("先自己想一想", "Think first")}</p>
            <p className="mt-1 text-[15px] leading-relaxed">{lesson.question[lang]}</p>
            {revealed ? (
              <p className="mt-3 border-t border-border pt-3 text-[15px] leading-relaxed text-foreground/90">{lesson.answer[lang]}</p>
            ) : (
              <Button
                variant="outline"
                className="mt-3 h-11"
                onClick={() => {
                  setRevealed(true);
                  onDone();
                }}
              >
                {tx("看看参考答案", "Show an answer")}
              </Button>
            )}
          </div>
          <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            <span className="text-muted-foreground">{tx("相关词", "Related")}</span>
            {lesson.terms.map((id) => (
              <Term key={id} id={id} />
            ))}
          </p>
          <button
            onClick={() => onTry(lesson.tryQuery)}
            className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent hover:underline"
          >
            {tx("用真实例子试试：", "Try it on a real case: ")}
            {lesson.tryQuery}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </li>
  );
}

/** The chain from demand down to power, with the companies we cover in each. */
function ChainMap({ onTry }: { onTry: (q: string) => void }) {
  const { lang, tx } = useI18n();
  const [kind, setKind] = useState<"ai" | "space" | "robotics">("ai");
  const rows = useMemo(
    () =>
      buildChain(kind, "", []).map((l) => ({
        ...l,
        tickers: Object.entries(KNOWLEDGE)
          .filter(([, k]) => (k.chain ?? "ai") === kind && k.layer === l.layer)
          .map(([ticker]) => ({ ticker, score: runSerenityAnalysis(ticker).finalScore }))
          .sort((a, b) => b.score - a.score),
      })),
    [kind],
  );
  return (
    <>
    <div role="group" aria-label={tx("选择产业链", "Choose a chain")} className="mb-5 grid grid-cols-3 rounded-lg bg-muted/60 p-1 text-sm">
      {([["ai", "AI", "AI"], ["space", "太空", "Space"], ["robotics", "机器人", "Robotics"]] as const).map(([id, zh, en]) => (
        <button key={id} onClick={() => setKind(id)} aria-pressed={kind === id} className={cn("min-h-10 rounded-md font-medium", kind === id ? "bg-background text-foreground" : "text-muted-foreground")}>
          {tx(zh, en)}
        </button>
      ))}
    </div>
    <ol className="relative space-y-4 border-l-2 border-border pl-5">
      {rows.map((r) => {
        const [name, role] = layerName(r.layer, lang);
        return (
          <li key={r.layer} className="relative">
            <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-accent bg-background" />
            <h4 className="text-[15px] font-semibold">{name}</h4>
            <p className="text-sm text-muted-foreground">{role || r.role}</p>
            {r.tickers.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {r.tickers.map((t) => (
                  <button
                    key={t.ticker}
                    onClick={() => onTry(t.ticker)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-sm hover:border-accent/60"
                  >
                    <span className="font-medium">{t.ticker}</span>
                    <span className="tabular-nums text-muted-foreground">{Math.round(t.score)}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-[13px] text-muted-foreground">{tx("知识库还没有收录这一层的公司", "No companies covered in this layer yet")}</p>
            )}
          </li>
        );
      })}
    </ol>
    </>
  );
}

const GROUPS: { id: TermGroup; zh: string; en: string }[] = [
  { id: "method", zh: "怎么思考", en: "How to think" },
  { id: "score", zh: "分数与风险", en: "Scores and risks" },
  { id: "tech", zh: "技术名词", en: "Technology" },
  { id: "filing", zh: "看懂财报", en: "Reading filings" },
];

function Glossary() {
  const { lang, tx } = useI18n();
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const hits = GLOSSARY.filter((g) =>
    `${g.name.zh} ${g.name.en} ${g.def[lang]}`.toLowerCase().includes(needle),
  );
  return (
    <>
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={tx("查一个词，例如 HBM", "Look up a word, e.g. HBM")}
          aria-label={tx("搜索词汇", "Search the glossary")}
          className="pl-9"
        />
      </div>
      {hits.length === 0 && (
        <p className="py-4 text-sm text-muted-foreground">
          {tx(`没有找到“${q}”。换个说法，或用英文缩写试试。`, `Nothing for “${q}”. Try another word or its abbreviation.`)}
        </p>
      )}
      <div className="space-y-5">
        {GROUPS.map((group) => {
          const items = hits.filter((h) => h.group === group.id);
          if (!items.length) return null;
          return (
            <div key={group.id}>
              <h4 className="mb-1 text-sm font-medium text-muted-foreground">{tx(group.zh, group.en)}</h4>
              <div className="divide-y divide-border/70 rounded-xl border border-border bg-card">
                {items.map((term) => (
                  <details key={term.id} className="group">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2.5 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                      {term.name[lang]}
                      <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="px-4 pb-4">
                      <TermBody term={term} />
                    </div>
                  </details>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function Method() {
  const { lang, tx } = useI18n();
  return (
    <div className="max-w-[62ch] space-y-4 text-[15px] leading-relaxed text-foreground/90">
      <p>
        {tx(
          "卡点评分由八项优势加分、各类风险扣分，再限制在 0–100 之间。每项打 0–5 分，满分时可得到的分数如下：",
          "Eight strengths add to the bottleneck score, risks subtract, and the result stays between 0 and 100. Each is rated 0–5. A full rating earns:",
        )}
      </p>
      <ul className="space-y-2">
        {Object.entries(FACTOR_WEIGHTS).map(([k, w]) => (
          <li key={k} className="grid grid-cols-[8.5rem_1fr_1.5rem] items-center gap-3 text-sm">
            <span>{lang === "zh" ? FACTOR_ZH[k] : FACTOR_LABELS[k]}</span>
            <span className="h-2 rounded-full bg-muted">
              <span className="block h-full rounded-full bg-primary" style={{ width: `${(w / 15) * 100}%` }} />
            </span>
            <span className="text-right tabular-nums text-muted-foreground">{w}</span>
          </li>
        ))}
      </ul>
      <p>{tx("风险每 1 分扣 2 分。85 分以上是首要研究对象，70 以上优先研究，55 以上值得跟踪，其余算早期线索。", "Each risk point costs 2. Above 85 is a top research priority, above 70 high, above 55 worth tracking, and the rest are early leads.")}</p>
      <p>
        {tx(
          "评分是人工判断，不会随新闻自动更新。每家公司都标了核实日期，标黄的表示还没对照最新财报。方法改编自开源的 ",
          "Scores are curated judgments that do not update with the news. Each company shows when it was last checked, and yellow means not yet checked against the latest results. The method is adapted from the open-source ",
        )}
        <a className="text-accent underline underline-offset-4" href="https://github.com/muxuuu/serenity-skill" target="_blank" rel="noreferrer noopener">
          serenity-skill
        </a>
        {tx("。本应用与被追踪的账号没有关系。", ". This app is not affiliated with the tracked account.")}
      </p>
    </div>
  );
}

export function LearnTab({ onAnalyze }: { onAnalyze: (q: string) => void }) {
  const { tx } = useI18n();
  const [read, setRead] = useStoredSet("serenity.lessonsRead.v1");
  const count = LESSONS.filter((l) => read.has(l.id)).length;
  const [open, setOpen] = useState<string | null>(() => LESSONS.find((l) => !read.has(l.id))?.id ?? null);

  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-[22px] font-semibold leading-snug tracking-tight">{tx("六堂小课，学会自己判断", "Six short lessons in judging for yourself")}</h2>
        <p className="mb-4 mt-1 text-[15px] leading-relaxed text-muted-foreground">
          {tx("不需要金融背景。每堂课几分钟，最后有一个问题给你想。", "No finance background needed. Each takes a few minutes and ends with a question.")}
          {count > 0 && <span className="text-foreground/90"> {tx(`已完成 ${count}／${LESSONS.length}。`, `${count} of ${LESSONS.length} done.`)}</span>}
        </p>
        <ol className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border bg-card">
          {LESSONS.map((l, i) => (
            <LessonCard
              key={l.id}
              lesson={l}
              index={i}
              done={read.has(l.id)}
              open={open === l.id}
              onOpen={() => setOpen(open === l.id ? null : l.id)}
              onDone={() => setRead(l.id, true)}
              onTry={onAnalyze}
            />
          ))}
        </ol>
      </section>

      <section>
        <h2 className="mb-1 text-xl font-semibold tracking-tight">{tx("进阶：读一份真的财报", "Next: read a real filing")}</h2>
        <FilingWalkthrough />
      </section>

      <section>
        <h2 className="mb-1 text-xl font-semibold tracking-tight">{tx("聪明人是怎么看走眼的", "How clever people got it wrong")}</h2>
        <p className="mb-4 text-[15px] leading-relaxed text-muted-foreground">{tx("三个真实案例。当时的理由，听起来都很有道理。", "Three real cases. At the time, each argument sounded sensible.")}</p>
        <CaseStudies />
      </section>

      <section>
        <h2 className="text-xl font-semibold tracking-tight">{tx("产业链地图", "Supply-chain maps")}</h2>
        <p className="mb-5 mt-1 text-[15px] leading-relaxed text-muted-foreground">
          {tx("从需求一路往下看到源头。数字是", "From demand down to the source. The number is the ")}
          <Term id="score">{tx("卡点评分", "bottleneck score")}</Term>
          {tx("，点公司可以看拆解。", ". Tap a company for the full breakdown.")}
        </p>
        <ChainMap onTry={onAnalyze} />
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold tracking-tight">{tx("词典", "Glossary")}</h2>
        <Glossary />
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold tracking-tight">{tx("分数是怎么算的", "How the score works")}</h2>
        <Method />
      </section>
    </div>
  );
}
