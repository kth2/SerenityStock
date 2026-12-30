// The Chinese edition must stay complete: every curated company, theme, list
// item, evidence source and role in English needs its counterpart.
import { KNOWLEDGE } from "@/lib/serenity/knowledge";
import { THEMES } from "@/lib/serenity/themes";
import { KNOWLEDGE_ZH, LAYER_ZH, ROLE_ZH, SOURCE_ZH, THEMES_ZH } from "@/lib/serenity/knowledge.zh";
import { isScored, runQuery } from "@/lib/serenity/engine";
import { localizeResult } from "@/lib/serenity/localize";
import { GLOSSARY } from "@/lib/learn/glossary";
import { LESSONS } from "@/lib/learn/lessons";

let pass = 0, fail = 0;
const ok = (n: string, c: boolean, x: unknown = "") => { if (c) pass++; else { fail++; console.log(`  ✗ ${n}`, x); } };

for (const [t, k] of Object.entries(KNOWLEDGE)) {
  const z = KNOWLEDGE_ZH[t];
  ok(`${t} exists`, !!z);
  if (!z) continue;
  ok(`${t} evidence`, z.ev.length === k.evidence.length);
  ok(`${t} weakeners`, z.weak.length === k.weakeners.length);
  ok(`${t} checks`, z.next.length === k.nextChecks.length);
  ok(`${t} notes`, Object.keys(k.factorNotes).sort().join() === Object.keys(z.notes ?? {}).sort().join());
  ok(`${t} layer`, k.layer in LAYER_ZH && k.scarceLayers.every((l) => l in LAYER_ZH));
  for (const e of k.evidence) ok(`source "${e.source}"`, e.source in SOURCE_ZH);
}
for (const d of THEMES) {
  const z = THEMES_ZH[d.id];
  ok(`theme ${d.id}`, !!z);
  if (!z) continue;
  ok(`${d.id} lists`, z.layers.length === d.layers.length && z.lower.length === d.popularButLower.length &&
    z.paths.length === d.evidencePaths.length && z.risks.length === d.risks.length && z.next.length === d.nextChecks.length);
  for (const c of d.candidates) ok(`${d.id}/${c.ticker}`, c.ticker in z.why && c.role in ROLE_ZH, c.role);
}

// Localising changes words, never numbers.
const none = new Map();
const en = runQuery("COHR", none) as any;
const zh = localizeResult(en, "zh") as any;
ok("score identical across languages", en.finalScore === zh.finalScore);
ok("text is Chinese", /[\u4e00-\u9fff]/.test(zh.whatItConstrains + zh.verdict));
ok("english untouched", localizeResult(en, "en") === en);
const theme = localizeResult(runQuery("AI CPO", none), "zh") as any;
ok("theme layers paired by name", theme.layers[0].name === "激光芯片与磷化铟产能", theme.layers[0]);
ok("Chinese theme query routes", (runQuery("光互连", none) as any).title === (runQuery("cpo", none) as any).title);
ok("Chinese power query routes", (runQuery("数据中心电力", none) as any).priorities.length > 0);

for (const [q, kind] of [["AI CPO", "theme"], ["HBM", "theme"], ["$CPO", undefined], ["Intc", undefined], ["WULF, CIFR, IREN", "comparison"]] as const)
  ok(`"${q}" routes to ${kind ?? "ticker"}`, (runQuery(q, none) as any).kind === kind, (runQuery(q, none) as any).kind);

// A company nobody researched must not receive an invented number.
const unknown = runQuery("ZZZZ", none) as any;
ok("unknown ticker is unscored", !isScored(unknown) && unknown.finalScore === 0, unknown.finalScore);
ok("curated ticker is scored", isScored(en));
const loud = new Map([["COHR", { ticker: "COHR", count: 99 } as any]]);
ok("popularity does not raise the bottleneck score", (runQuery("COHR", loud) as any).finalScore === en.finalScore);
const cmp = runQuery("ZZZZ, COHR", none) as any;
ok("unscored ranks last", cmp.ranked[0].ticker === "COHR");

const ids = new Set(GLOSSARY.map((g) => g.id));
ok("glossary ids unique", ids.size === GLOSSARY.length);
for (const l of LESSONS) for (const t of l.terms) ok(`lesson ${l.id} term ${t}`, ids.has(t));

console.log(`\n${pass} passed, ${fail} failed\n`);
if (fail) process.exit(1);
