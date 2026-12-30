// Lightweight EN/中文 internationalization: a context + a flat key→{en,zh}
// dictionary. Components call t("key") and re-render when the language toggles.
// The choice is persisted in localStorage. Built-in analyses are translated when
// shown (serenity/localize.ts); AI mode is asked to reply in Chinese.

import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type Lang = "en" | "zh";

const STORAGE_KEY = "serenity.lang.v1";

type Entry = { en: string; zh: string };

const DICT: Record<string, Entry> = {
  // Header
  "app.subtitle": { en: "find what the supply chain is really waiting for", zh: "看懂供应链真正卡在哪里" },
  "app.updated": { en: "Updated", zh: "更新于" },
  "lang.toggle": { en: "中文", zh: "EN" },
  "badge.offline": { en: "Offline", zh: "离线" },
  "badge.sample": { en: "Sample data", zh: "示例数据" },

  // Tabs
  "tab.analyze": { en: "Analyze", zh: "分析" },
  "tab.dashboard": { en: "Today", zh: "今日" },
  "tab.tickers": { en: "Tickers", zh: "个股" },
  "tab.skill": { en: "Learn", zh: "学堂" },
  "tab.marketmind": { en: "What if", zh: "市场推演" },
  // Short labels for the stacked phone tab bar (five tabs must fit at 320px).
  "tab.analyze.short": { en: "Analyze", zh: "分析" },
  "tab.marketmind.short": { en: "What if", zh: "推演" },
  "tab.dashboard.short": { en: "Today", zh: "今日" },
  "tab.tickers.short": { en: "Tickers", zh: "个股" },
  "tab.skill.short": { en: "Learn", zh: "学堂" },

  // MarketMind simulator
  "mm.title": { en: "MarketMind Simulator", zh: "MarketMind 市场推演" },
  "mm.tagline": { en: "Analysis tells you what is happening. This asks how different people in the market might react to it.", zh: "分析告诉你发生了什么。推演则问：不同的人会怎么反应？" },
  "mm.desc": { en: "Six simulated participants react twice, the second time to each other, and you get a scenario report. It explores possibilities and does not predict prices.", zh: "六类模拟参与者先各自反应，再看过彼此的反应后调整一次，最后写成情景报告。它帮你想到更多可能，不预测价格。" },
  "mm.placeholder": { en: "AAOI, neocloud…", zh: "AAOI、光互连…" },
  "mm.run": { en: "Run simulation", zh: "开始推演" },
  "mm.running": { en: "Simulating…", zh: "推演中…" },
  "mm.cancel": { en: "Cancel", zh: "取消" },
  "mm.calls": { en: "calls", zh: "次调用" },
  "mm.needsAi": { en: "This needs an AI model. Google Gemini’s free tier is enough.", zh: "推演需要连接一个 AI 模型，Google Gemini 的免费额度就够用。" },
  "mm.empty": { en: "Your report will appear here.", zh: "推演报告会显示在这里。" },
  "mm.disclaimer": {
    en: "Scenario exploration only — simulated participant reactions, not predictions, not investment advice. Agents are LLM role-play, not calibrated market models.",
    zh: "仅为情景推演，模拟参与者反应，不是预测，也不构成投资建议。各智能体为大模型角色扮演，并非经过校准的市场模型。",
  },

  // Report sections
  "mm.sec.serenity": { en: "Serenity situation", zh: "Serenity 情况判断" },
  "mm.sec.round1": { en: "Round 1 — initial reactions", zh: "第一轮，初始反应" },
  "mm.sec.round2": { en: "Round 2 — reacting to each other", zh: "第二轮，相互反应" },
  "mm.sec.cascade": { en: "How it could cascade", zh: "可能的连锁反应" },
  "mm.sec.scenarios": { en: "Bull / base / bear", zh: "乐观 / 中性 / 悲观" },
  "mm.sec.risks": { en: "Key risks", zh: "主要风险" },
  "mm.sec.watch": { en: "What to watch next", zh: "下一步关注" },
  "mm.sec.reflexivity": { en: "Reflexivity", zh: "自我强化效应" },
  "mm.bull": { en: "Bull", zh: "乐观" },
  "mm.base": { en: "Base", zh: "中性" },
  "mm.bear": { en: "Bear", zh: "悲观" },
  "mm.conditions": { en: "Conditions", zh: "前提条件" },
  "mm.conviction": { en: "conviction", zh: "信念度" },
  "mm.triggers": { en: "Would act on", zh: "触发条件" },
  "mm.risks": { en: "Would be wrong if", zh: "证伪条件" },
  "mm.degraded": { en: "no response", zh: "无响应" },
  "mm.retries": { en: "retried {n}×", zh: "重试 {n} 次" },
  "mm.converged": {
    en: "Participants converged after round 1, so round 2 was skipped to save calls.",
    zh: "参与者在第一轮后已高度一致，因此跳过第二轮以节省调用。",
  },
  "mm.history": { en: "Past simulations", zh: "历史推演" },
  "mm.historyEmpty": {
    en: "Simulations are saved here (locally in your browser).",
    zh: "推演结果会保存在这里（仅存于你的浏览器本地）。",
  },
  "mm.stance.bullish": { en: "bullish", zh: "看多" },
  "mm.stance.bearish": { en: "bearish", zh: "看空" },
  "mm.stance.neutral": { en: "neutral", zh: "中性" },

  // Agent names
  "mm.agent.retail": { en: "Retail Investors", zh: "散户投资者" },
  "mm.agent.momentum": { en: "Momentum Traders", zh: "动量交易者" },
  "mm.agent.value": { en: "Value Investors", zh: "价值投资者" },
  "mm.agent.short": { en: "Short Sellers", zh: "做空者" },
  "mm.agent.institution": { en: "Hedge Funds / Institutions", zh: "对冲基金 / 机构" },
  "mm.agent.options": { en: "Options / Market Makers", zh: "期权 / 做市商" },


  // Theme radar / period digest
  "radar.title": { en: "What the feed is talking about", zh: "大家在谈什么" },
  "radar.sub": { en: "Share of posts by supply-chain theme, compared with the period before", zh: "各供应链主题占帖子的比例，以及与上一期相比的变化" },
  "radar.weekly": { en: "Weekly", zh: "每周" },
  "radar.monthly": { en: "Monthly", zh: "每月" },
  "radar.sample": { en: "{posts} posts · {mentions} mentions", zh: "{posts} 条帖子 · {mentions} 次提及" },
  "radar.thin": { en: "Few posts this period, so one busy day can skew it. Treat this as a hint.", zh: "这一期帖子不多，某一天多发几条就会左右结果，只能当参考。" },
  "radar.unclassified": { en: "{n} posts matched no theme", zh: "{n} 条帖子不属于任何主题" },
  "radar.noData": { en: "No period data yet — it builds up as the daily pipeline runs.", zh: "暂无周期数据，随每日流程运行逐步累积。" },
  "trend.rising": { en: "rising", zh: "升温" },
  "trend.cooling": { en: "cooling", zh: "降温" },
  "trend.steady": { en: "steady", zh: "持平" },
  "trend.new": { en: "new", zh: "新增" },
  "trend.thin": { en: "too thin to judge", zh: "样本不足" },

  // Priority board
  "prio.title": { en: "Where to spend your reading time", zh: "先读哪几家" },
  "prio.sub": { en: "Attention set against the bottleneck score. A reading list, not a buy list.", zh: "把关注度和卡点评分放在一起看。这是阅读清单，不是买入清单。" },
  "prio.priority": { en: "Read first", zh: "值得先读" },
  "prio.priorityWhy": { en: "Discussed, and scores well", zh: "有人谈，卡点评分也不错" },
  "prio.crowded": { en: "Loud, weak grip", zh: "声量大，但控制力弱" },
  "prio.crowdedWhy": { en: "Plenty of attention without a proven bottleneck", zh: "很热闹，却没有证明自己卡住了什么" },
  "prio.quiet": { en: "Quietly strong", zh: "被忽略的" },
  "prio.quietWhy": { en: "Scores well, rarely discussed", zh: "卡点评分不错，却少有人谈" },
  "prio.needsResearch": { en: "Not researched yet", zh: "还没研究过" },
  "prio.needsResearchWhy": { en: "Mentioned, but not in the knowledge base, so no score", zh: "有人提到，但不在知识库里，所以没有评分" },
  "prio.attention": { en: "attention", zh: "关注度" },
  "prio.bottleneck": { en: "bottleneck", zh: "卡点" },
  "prio.empty": { en: "Nothing in this bucket this period.", zh: "本期该类别为空。" },

  // AI digest
  "insight.button": { en: "Write digest with AI", zh: "用 AI 生成摘要" },
  "insight.running": { en: "Writing…", zh: "生成中…" },
  "insight.needsAi": {
    en: "Connect an AI model to add a written interpretation. The figures above need no key.",
    zh: "连接 AI 模型可添加文字解读。上方数据无需密钥。",
  },
  "insight.shift": { en: "What shifted", zh: "变化" },
  "insight.layer": { en: "Implied scarce layer", zh: "推断的稀缺环节" },
  "insight.priorities": { en: "Research first", zh: "优先研究" },
  "insight.warnings": { en: "Crowded — check carefully", zh: "拥挤，需谨慎核查" },
  "insight.contrarian": { en: "Under-discussed", zh: "被忽视的" },
  "insight.falsifiers": { en: "What would prove this wrong", zh: "什么情况说明判断错了" },
  "insight.nextCheck": { en: "Next check", zh: "下一步核查" },
  "insight.disclaimer": {
    en: "Research priorities only — a reading list built from social-tier signals, never buy/sell advice. Verify with primary sources before acting.",
    zh: "仅为研究优先级，基于社交层级信号的阅读清单，不构成买卖建议。行动前请以一手来源核实。",
  },

  // Analyze hero
  "analyze.title": { en: "What do you want to understand?", zh: "你想弄懂哪家公司，或哪个主题？" },
  "analyze.placeholder": { en: "AAOI, neocloud, robotics…", zh: "AAOI、光互连、机器人…" },
  "analyze.button": { en: "Analyze", zh: "开始分析" },
  "analyze.running": { en: "Running skill…", zh: "分析中…" },
  "analyze.researching": { en: "Researching…", zh: "研究中…" },
  "analyze.try": { en: "Try:", zh: "试试：" },
  "analyze.desc": { en: "One ticker gives a full breakdown, several are compared side by side, and words such as “liquid cooling” scan a whole theme.", zh: "输入一个代码，拆解这家公司；输入几个代码，并排比较；输入文字（例如“液冷”），扫描整个主题。" },
  "analyze.aiOn": { en: "AI research is on", zh: "AI 研究已开启" },
  "analyze.aiOnTail": { en: ". Names outside the built-in list are researched by your model.", zh: "。内置名单以外的公司，会交给你的模型研究。" },
  "analyze.connectAi": { en: "Connect an AI model", zh: "连接 AI 模型" },
  "analyze.connectAiTail": { en: " to research names outside the built-in list.", zh: "，就能研究内置名单以外的公司。" },
  "analyze.empty": { en: "Not sure where to start? Pick a question below.", zh: "不知道从哪里开始？选一个问题试试。" },
  "analyze.aiNudge": {
    en: "This name isn't in the built-in knowledge base, so you're seeing the generic research scaffold.",
    zh: "该标的不在内置知识库中，因此显示的是通用研究框架。",
  },
  "analyze.aiNudgeCta": { en: "Connect a free AI model", zh: "连接一个免费 AI 模型" },
  "analyze.aiNudgeTail": { en: " to get a full researched analysis instead.", zh: "以获得完整的研究分析。" },
  "badge.aiUnverified": { en: "AI · unverified", zh: "AI · 未核实" },

  // Result kinds
  "kind.ticker": { en: "single company", zh: "单一公司" },
  "kind.comparison": { en: "comparison", zh: "对比" },
  "kind.theme": { en: "theme scan", zh: "主题扫描" },

  // History
  "history.title": { en: "Past analyses", zh: "历史分析" },
  "history.clear": { en: "Clear", zh: "清空" },
  "history.empty": {
    en: "Analyses are saved here (locally in your browser) with timestamps.",
    zh: "分析结果会带时间戳保存在这里（仅存于你的浏览器本地）。",
  },

  // Dashboard
  "dash.updated": { en: "Data updated", zh: "数据更新于" },
  "dash.refresh": { en: "Refresh", zh: "刷新" },
  "dash.refreshing": { en: "Refreshing…", zh: "刷新中…" },

  // Manual scrape (dispatches the GitHub Actions pipeline)
  "scrape.run": { en: "Scrape now", zh: "立即抓取" },
  "scrape.reload": { en: "Reload data", zh: "重载数据" },
  "scrape.starting": { en: "Starting…", zh: "启动中…" },
  "scrape.scraping": { en: "Scraping…", zh: "抓取中…" },
  "scrape.building": { en: "Building site…", zh: "构建站点…" },
  "scrape.reloading": { en: "Reloading…", zh: "重载中…" },
  "scrape.done": { en: "Updated ✓", zh: "已更新 ✓" },
  "scrape.failed": { en: "Scrape failed", zh: "抓取失败" },
  "scrape.note": {
    en: "Runs the GitHub Actions pipeline (scrape → process → deploy), ~2–3 min, then reloads.",
    zh: "运行 GitHub Actions 流程（抓取 → 处理 → 部署），约 2–3 分钟，然后重新加载。",
  },
  "scrape.tokenTitle": { en: "Connect GitHub to scrape", zh: "连接 GitHub 以抓取" },
  "scrape.tokenIntro": {
    en: "Triggering a real scrape runs your GitHub Actions workflow, which needs a token. It is stored only in this browser and sent directly to GitHub — never committed.",
    zh: "触发真正的抓取会运行你的 GitHub Actions 工作流，需要一个令牌。它仅保存在本浏览器中并直接发送给 GitHub，绝不提交到代码库。",
  },
  "scrape.tokenSecurity": {
    en: "Use a fine-grained token scoped to this one repo with only “Actions: read and write”.",
    zh: "请使用仅针对该仓库、且仅具有 “Actions: 读写” 权限的细粒度令牌。",
  },
  "scrape.tokenLabel": { en: "GitHub token", zh: "GitHub 令牌" },
  "scrape.repoLabel": { en: "Repository (owner/repo)", zh: "仓库（owner/repo）" },
  "scrape.save": { en: "Save & scrape", zh: "保存并抓取" },
  "scrape.forget": { en: "Remove token", zh: "移除令牌" },
  "scrape.cancel": { en: "Cancel", zh: "取消" },
  "dash.source": { en: "Source", zh: "来源" },
  "dash.trackingNote": { en: "Post tracking is best effort and can miss days. Analysis does not depend on it.", zh: "帖子追踪尽力而为，偶尔会漏掉几天。分析功能不受影响。" },
  "stat.mentions": { en: "Mentions", zh: "提及次数" },
  "stat.mentionsSub": { en: "from {n} posts", zh: "来自 {n} 条帖子" },
  "stat.tickers": { en: "Companies", zh: "提到的公司" },
  "stat.tickersSub": { en: "{n} new this week", zh: "本周新增 {n} 个" },
  "stat.week": { en: "Mentions (7d)", zh: "提及（7天）" },
  "stat.top": { en: "Most mentioned", zh: "提及最多" },
  "chart.freq": { en: "Mention frequency", zh: "提及频率" },
  "chart.freqSub": { en: "Ticker mentions per day, all tickers", zh: "每日个股提及数（全部）" },
  "chart.top": { en: "Top tickers", zh: "热门个股" },
  "chart.topSub": { en: "By mention count — tap a bar to open the ticker", zh: "按提及次数，点击柱状条查看个股" },
  "feed.title": { en: "Latest posts", zh: "最新帖子" },
  "feed.sub": { en: "Social posts are leads, not evidence", zh: "社交帖子只是线索，不是证据" },
  "feed.source": { en: "Original", zh: "看原帖" },
  "digest.title": { en: "Weekly digest", zh: "每周摘要" },
  "digest.discussed": { en: "Most discussed", zh: "讨论最多" },
  "digest.new": { en: "New this week", zh: "本周新增" },
  "digest.topSignal": { en: "Highest signal", zh: "信号最强" },
  "digest.nothing": { en: "Nothing yet", zh: "暂无" },

  // Sample banner
  "banner.sample": {
    en: "Showing sample data to demonstrate the app. The daily pipeline replaces this with live data on its first successful run.",
    zh: "当前显示的是用于演示的示例数据。每日数据流程在首次成功运行后会替换为实时数据。",
  },

  // Data unavailable
  "data.unavailable": { en: "Posts could not be loaded", zh: "帖子数据加载不了" },
  "data.unavailableNote": { en: "Check your connection and try again. Analyze and Learn still work.", zh: "请检查网络后再试。「分析」和「学堂」仍可正常使用。" },

  // Scorecard / analysis section titles
  "sec.constrains": { en: "What exactly does it constrain?", zh: "它究竟卡住了哪个环节？" },
  "sec.chain": { en: "Value-chain breakdown", zh: "产业链拆解" },
  "sec.scorecard": { en: "Bottleneck scorecard", zh: "卡点评分卡" },
  "sec.evidence": { en: "Evidence (graded per the evidence ladder)", zh: "证据（按证据阶梯分级）" },
  "sec.marketMiss": { en: "What the market may be missing", zh: "市场可能没看清的地方" },
  "sec.weakeners": { en: "What could prove this wrong", zh: "什么情况说明判断错了" },
  "sec.nextChecks": { en: "Next verification steps", zh: "下一步核查" },
  "sec.systemChange": { en: "System change driving the theme", zh: "驱动该主题的系统性变化" },
  "sec.layers": { en: "Layers ranked first (scarcest at top)", zh: "先给环节排序（最稀缺在最上）" },
  "sec.priorities": { en: "Research priority list (not a buy list)", zh: "优先研究名单（不是买入名单）" },
  "sec.popularLower": { en: "Popular, but ranked lower", zh: "热门但排名较低" },
  "sec.evidencePaths": { en: "Where the evidence lives", zh: "证据在哪里核查" },
  "sec.themeWrong": { en: "What could prove the theme wrong", zh: "什么情况说明主题判断错了" },
  "sec.nextMoves": { en: "Next research moves", zh: "下一步研究动作" },

  // Serenity signal score (deterministic, from the mention feed)
  "signal.label": { en: "Attention", zh: "关注度" },
  "signal.full": { en: "Attention score", zh: "关注度" },
  "signal.explain": { en: "0–100, computed only from posts: how often, how recently and how strongly a name is discussed. It measures volume, not quality.", zh: "0–100 分，只从帖子算出：提得多不多、近不近、语气强不强。它衡量声量，不衡量质量。" },
  "signal.band.high": { en: "Very loud", zh: "很热" },
  "signal.band.constructive": { en: "Lively", zh: "较热" },
  "signal.band.mixed": { en: "Moderate", zh: "一般" },
  "signal.band.weak": { en: "Quiet", zh: "冷清" },
  "sort.label": { en: "Sort", zh: "排序" },
  "sort.mentions": { en: "Mentions", zh: "提及数" },
  "sort.signal": { en: "Attention", zh: "关注度" },
  "col.signal": { en: "Attention", zh: "关注度" },
  "col.price": { en: "Price", zh: "价格" },

  // Price chip
  "price.delayed": { en: "Indicative price, may be delayed", zh: "指示性价格，可能有延迟" },
  "price.source": { en: "Source", zh: "来源" },
  "price.asOf": { en: "as of", zh: "截至" },

  // Live data
  "live.badge": { en: "live price attached", zh: "已附加实时价格" },
  "live.note": {
    en: "Recent price context was fetched and passed to the AI. Prices are indicative and may be delayed.",
    zh: "已获取近期价格并提供给 AI。价格仅供参考，可能有延迟。",
  },

  // Disclaimers
  "disc.research": { en: "Research support only, not a buy or sell recommendation. The decision is yours.", zh: "仅供研究参考，不是买卖建议。决定权在你。" },
};

interface I18nValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggle: () => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  /** Inline pair for copy used in one place. */
  tx: (zh: string, en: string) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

function loadLang(): Lang {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === "zh" || v === "en") return v;
    // Default to Chinese if the browser prefers it.
    if (typeof navigator !== "undefined" && /^zh/i.test(navigator.language)) return "zh";
  } catch {
    /* ignore */
  }
  return "en";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(loadLang);

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const toggle = useCallback(() => setLang(lang === "en" ? "zh" : "en"), [lang, setLang]);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      const entry = DICT[key];
      let s = entry ? entry[lang] : key;
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
      return s;
    },
    [lang],
  );

  const tx = useCallback((zh: string, en: string) => (lang === "zh" ? zh : en), [lang]);

  return <I18nContext.Provider value={{ lang, setLang, toggle, t, tx }}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
