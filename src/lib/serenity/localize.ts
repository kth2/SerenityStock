// Display-time translation of built-in analyses. Results are always computed
// (and stored in history) in English; this swaps the words when they are shown,
// so switching language also translates past analyses and never touches a score.

import type { AnalysisResult, SerenityAnalysis, ThemeAnalysis } from "@/types";
import type { Lang } from "@/lib/i18n";
import { isCurated } from "./engine";
import { KNOWLEDGE } from "./knowledge";
import { KNOWLEDGE_ZH, LAYER_ZH, ROLE_ZH, SOURCE_ZH, THEMES_ZH, VERDICT_ZH } from "./knowledge.zh";
import { THEMES } from "./themes";

const COMPANY_MARK = " ◀ company";

/** Use the translated list only while it still lines up with the English one. */
const list = (en: string[], zh?: string[]) => (zh && zh.length === en.length ? zh : en);

function chainZh(a: SerenityAnalysis): SerenityAnalysis["chain"] {
  return a.chain.map((c) => {
    const mine = c.layer.includes(COMPANY_MARK);
    const zh = LAYER_ZH[c.layer.replace(COMPANY_MARK, "")];
    return zh ? { ...c, layer: zh[0] + (mine ? COMPANY_MARK : ""), role: zh[1] } : c;
  });
}

function tickerZh(a: SerenityAnalysis): SerenityAnalysis {
  const shared = {
    verdict: VERDICT_ZH[a.verdict] ?? a.verdict,
    chain: chainZh(a),
    scarceLayers: a.scarceLayers.map((l) => LAYER_ZH[l]?.[0] ?? l),
  };
  if (a.mode === "ai") return { ...a, ...shared }; // the model already answered in Chinese
  const z = isCurated(a.ticker) ? KNOWLEDGE_ZH[a.ticker] : undefined;
  if (!z) {
    return {
      ...a,
      ...shared,
      whatItConstrains:
        "还不知道。研究的第一个问题是：“这家公司究竟卡住了什么？”在能用一句有证据的话回答之前，它只是线索，不是论点。",
      chainPosition:
        "产业链位置尚未核实。先把它归入其中一类：控制稀缺环节、供应稀缺环节、受益于趋势、控制力弱，或主要是故事。",
      marketMayMiss: "未知。目前唯一的信号是有人提到它。社交帖子只用来找线索，结论要靠一手资料。",
      evidence: a.evidence.map((e) => ({
        ...e,
        claim: "追踪账号曾提到它",
        source: SOURCE_ZH[e.source] ?? e.source,
      })),
      weakeners: ["论点可能完全是叙事，还没有任何一手证据", "产业链位置未确认，可能只是搭上趋势、没有控制力"],
      nextChecks: [
        "找出最新 10-K 或年报：分部收入与客户集中度",
        "确认它所在的产业链环节，以及这一层有几家供应商",
        "排序之前，先找到一项一手证据（监管文件、订单或合约）",
      ],
    };
  }
  const claims = list(a.evidence.map((e) => e.claim), z.ev);
  return {
    ...a,
    ...shared,
    whatItConstrains: z.what,
    chainPosition: z.pos,
    factors: a.factors.map((f) => (f.note ? { ...f, note: z.notes?.[f.key] ?? f.note } : f)),
    marketMayMiss: z.miss,
    evidence: a.evidence.map((e, i) => ({ ...e, claim: claims[i], source: SOURCE_ZH[e.source] ?? e.source })),
    weakeners: list(a.weakeners, z.weak),
    nextChecks: list(a.nextChecks, z.next),
  };
}

function themeZh(a: ThemeAnalysis): ThemeAnalysis {
  if (a.ai) return a;
  const def = THEMES.find((d) => d.id === a.themeId || d.title === a.title);
  const z = def && THEMES_ZH[def.id];
  if (!def || !z) {
    return {
      ...a,
      title: `主题扫描：${a.query}`,
      systemChange:
        "内置知识库还没有覆盖这个主题，所以不给排名：没有排名，好过编一个。下面是一次完整研究会走的步骤，你可以照着做。",
      layers: [
        { name: "1. 把故事翻译成系统变化", rationale: "什么技术或经济变化在推动需求？真正卡住的是哪种物理约束（电力、带宽、良率、纯度、周期）？", scarcity: 0 },
        { name: "2. 画出产业链", rationale: "需求 → 集成 → 模块 → 芯片 → 制程与封装 → 设备 → 材料 → 基础设施", scarcity: 0 },
        { name: "3. 找到稀缺环节", rationale: "供应商少、认证久、扩产难、诀窍关键、交期长", scarcity: 0 },
        { name: "4. 列出 20 家以上公司，再筛到 3–7 家", rationale: "逐家归类：控制、供应、受益、控制力弱、故事", scarcity: 0 },
      ],
      popularButLower: [{ name: "这个主题里最常被提到的那只股票", why: "热度集中在最显眼的一层，而那里很少是稀缺的一层，所以先给环节排序" }],
      evidencePaths: ["一手优先：监管文件、交易所公告、电话会记录、订单、专利、项目备案", "可信的行业媒体作佐证，社交帖子只用来找线索"],
      risks: ["有叙事却没有稀缺环节，这是最常见的失败方式", "证据出现之前，估值已经计入了故事"],
      nextChecks: ["用一句话回答：每家候选公司究竟卡住了什么？", "每家找两项具体证据，至少一项是一手资料", "投入之前先写下：出现什么情况，说明想法错了"],
      note: undefined,
    };
  }
  const layerZh = (name: string) => z.layers[def.layers.findIndex((l) => l.name === name)];
  return {
    ...a,
    title: z.title,
    systemChange: z.change,
    layers: a.layers.map((l) => {
      const t = layerZh(l.name);
      return t ? { ...l, name: t[0], rationale: t[1] } : l;
    }),
    priorities: a.priorities.map((p) => ({
      ...p,
      role: ROLE_ZH[p.role] ?? p.role,
      whyRanked: z.why[p.ticker] ?? p.whyRanked,
      verdict: VERDICT_ZH[p.verdict] ?? p.verdict,
    })),
    popularButLower: a.popularButLower.map((p, i) => {
      const t = z.lower[i];
      return t ? { name: t[0], why: t[1] } : p;
    }),
    evidencePaths: list(a.evidencePaths, z.paths),
    risks: list(a.risks, z.risks),
    nextChecks: list(a.nextChecks, z.next),
  };
}

export function localizeResult<T extends AnalysisResult>(result: T, lang: Lang): T {
  if (lang !== "zh") return result;
  if (result.kind === "theme") return themeZh(result) as T;
  if (result.kind === "comparison") return { ...result, ranked: result.ranked.map(tickerZh) } as T;
  return tickerZh(result as SerenityAnalysis) as T;
}

/** History label in the reader's language. */
export function labelOf(result: AnalysisResult, lang: Lang): string {
  if (result.kind === "theme") return localizeResult(result, lang).title;
  if (result.kind === "comparison") return result.ranked.map((r) => `$${r.ticker}`).join(" vs ");
  return result.companyName === result.ticker ? `$${result.ticker}` : `$${result.ticker} · ${result.companyName}`;
}

/** One line on what a curated company does in the chain. */
export function constraintOf(ticker: string, lang: Lang): string | null {
  if (!isCurated(ticker)) return null;
  return lang === "zh" ? (KNOWLEDGE_ZH[ticker]?.what ?? null) : KNOWLEDGE[ticker].whatItConstrains;
}

export function layerName(layer: string, lang: Lang): [name: string, role: string] {
  const zh = LAYER_ZH[layer];
  return lang === "zh" && zh ? zh : [layer, ""];
}

export function themeTitle(id: string, fallback: string, lang: Lang): string {
  if (lang !== "zh") return fallback;
  if (id === "semicap") return "半导体、封装与设备";
  if (id === "policy") return "政策、出口管制与关税";
  return THEMES_ZH[id]?.title ?? fallback;
}
