# Serenity Stock Tracker

A **personal research assistant** powered by the Serenity supply-chain
bottleneck methodology — an installable, offline-capable **PWA** that runs the
open [serenity-skill](https://github.com/muxuuu/serenity-skill) research
workflow (bundled in full under [`skill/`](skill/)) against **any ticker, list
of tickers, or theme** you type, on demand.

It also tracks stock mentions by
[@aleabitoreddit](https://x.com/aleabitoreddit) ("Serenity") as a best-effort
background feature.

Built with **Vite + React 18 + TypeScript + Tailwind CSS + shadcn-style UI +
Recharts**, deployed as a static site to **GitHub Pages**, refreshed daily by a
**GitHub Actions** pipeline.

> **Disclaimer** — unofficial and independent. Research support only, never
> investment advice. Every analysis is a methodology-driven first pass over a
> curated knowledge base — verify each claim through the primary-source paths
> it lists before acting.

---

## Features

Five tabs, fully available in Chinese and English:

- **Today**: a plain-language briefing on the latest week with enough posts, what to
  read first, one idea a day, and the raw posts and charts on request.
- **Analyze**: company, comparison or theme (below).
- **Tickers**: every company mentioned, by attention or count.
- **What if** (MarketMind): six simulated market participants react to a situation.
- **Learn**: six short lessons, a map of the AI supply chain, a glossary, and how
  the score works. Dotted-underlined terms anywhere in the app open the glossary.

Following companies over time:

- **Sources and dates**: checked profiles link every claim to its document. Profiles
  not yet checked against current results say so in yellow (`reviewed` in
  `knowledge.ts`).
- **Reported figures and results calendar**: `npm run filings` reads the SEC's public
  API daily. It needs a repository secret `SEC_CONTACT_EMAIL` with a real address,
  because the SEC refuses requests without one. Until then the calendar uses rough
  dates from the last check.
- **Watch notes and simulation reviews**: stored only in the browser, with export and
  import for notes. The Today tab reminds you after results or 30 days.

Two rules keep the numbers honest: a company outside the knowledge base gets **no
score**, and mention counts never affect the bottleneck score.

### Analyze — the primary feature

An on-demand Serenity Skill runner. Type:

- **A ticker** (`AAOI`, `$WULF`) → single-company challenge: value-chain
  breakdown, scarce-layer flags, bottleneck scorecard, graded evidence, what
  the market may be missing, failure conditions, next verification steps.
- **Several tickers** (`WULF, CIFR, IREN`) → candidate comparison, ranked by
  bottleneck score, each candidate expandable to its full analysis.
- **A theme** (`neocloud stocks`, `AI CPO`, `data center power`, `robotics`)
  → theme scan in the skill's style: the system change, **layers ranked before
  companies** (scarcest first), a research priority list, at least one popular
  area ranked lower with the reason, evidence paths, risks, and next moves.

All output follows SKILL.md; the scorecard math is an exact port of
`skill/scripts/serenity_scorecard.py`. Runs without live sources are honestly
labeled *initial pass — source checks remain*. Past analyses persist in
`localStorage` with timestamps for easy revisit (deletable per-entry).

The curated knowledge base covers the Serenity universe across AI
infrastructure (optics, power, HBM, packaging metrology, networking, cooling)
and neoclouds ($CRWV, $NBIS, $IREN, $APLD, $CIFR, $WULF, …).

Every scored term is explained in plain language right in the UI (e.g. *Chokepoint
severity → "Is this a genuine bottleneck — a step nothing can skip?"*), so you
don't need finance jargon to read a scorecard.

### AI research (bring your own key)

For any ticker or theme **outside the built-in knowledge base**, connect your own
AI model and the app researches it with the full Serenity workflow instead of
showing the generic scaffold. Configured in **Analyze → AI (gear)**:

- **Any endpoint** — presets for Google Gemini (free tier), OpenRouter, Groq
  (free tier), OpenAI, and local Ollama, plus a **Custom** option that accepts
  any OpenAI-compatible or Gemini-compatible **API URL, key, and model name**.
- **Private by design** — this is a static site with no backend. Your endpoint,
  key, and model are stored **only in your browser** (localStorage) and calls go
  **directly** from your browser to the provider you choose.
- **Methodology stays canonical** — the model returns qualitative research plus
  0–5 factor/penalty *ratings*; the app computes the bottleneck score **locally**
  with the exact scorecard math, so the number means the same thing no matter
  which model runs.
- **Honest by default** — free-tier models have no live web access, so AI answers
  come from training knowledge and are labeled **AI · unverified**; the model is
  instructed to grade evidence on the ladder and never invent filings, and it
  declines tickers it doesn't recognize rather than hallucinate.

Curated names always use the vetted deterministic engine — AI only fills the gaps.

### Background: tweet tracking

- Site furniture is removed before counting: quote cards and timestamp-only entries
  are not treated as posts (`authoredText` in `scripts/lib/text.mjs`).
- Fed by a daily scraper that is **best-effort by design** — X actively resists
  scraping (see reliability notes below); the Analyze tab works regardless.
- **Optional Claude-API analyses** — with an `ANTHROPIC_API_KEY` secret the
  daily pipeline runs the actual skill through Claude and the UI shows those
  richer markdown analyses instead of the simulated engine.

### Platform

- **PWA** — installable (manifest + icons), auto-updating service worker,
  offline caching of the app shell and latest data. Mobile-first, dark mode.
  Analyses run entirely in the browser, so the Analyze tab works offline too.

## Architecture

```
In-browser research engine (no backend, works offline):
  src/lib/serenity/engine.ts     query router: ticker / comparison / theme
  src/lib/serenity/knowledge.ts  curated per-ticker value-chain knowledge
  src/lib/serenity/themes.ts     theme definitions (layers, candidates, risks)
  src/lib/serenity/scorecard.ts  exact port of serenity_scorecard.py + plain-language legend
  src/lib/serenity/ai.ts         BYOK AI client (Gemini + OpenAI-compatible)
  src/lib/serenity/analyze.ts    async orchestrator: curated engine ↔ AI fallback
  src/hooks/useAnalysisHistory.ts  localStorage history

Background data pipeline:
┌───────────────────── GitHub Actions (daily 06:30 UTC) ─────────────────────┐
│ scripts/scrape.mjs      Playwright → x.com/aleabitoreddit (scroll+extract) │
│                         fallback: Twitter syndication endpoint             │
│         ↓ public/data/tweets.json (merged, deduped, capped)                │
│ scripts/process.mjs     $TICKER extraction + sentiment + aggregates        │
│         ↓ public/data/mentions.json                                        │
│ scripts/analyze.mjs     (optional) Claude API × bundled Serenity Skill     │
│         ↓ public/data/analyses.json                                        │
│ commit → push → triggers deploy.yml → GitHub Pages rebuild                 │
└────────────────────────────────────────────────────────────────────────────┘

Frontend (static, no backend):
  src/hooks/useData.ts          fetches the JSON (SW-cached for offline)
  src/lib/serenity/scorecard.ts exact port of serenity_scorecard.py math
  src/lib/serenity/knowledge.ts curated value-chain knowledge base
  src/lib/serenity/engine.ts    simulated skill runs in the browser
```

## Project structure

```
├── .github/workflows/
│   ├── update-data.yml     daily scrape → process → analyze → commit
│   └── deploy.yml          build + deploy to GitHub Pages on push to main
├── public/
│   ├── data/               tweets.json · mentions.json · analyses.json
│   └── icons/              PWA icons (regenerate: npm run icons)
├── scripts/
│   ├── scrape.mjs          Playwright scraper (+ syndication fallback)
│   ├── process.mjs         mention/sentiment processor
│   ├── analyze.mjs         optional Claude-API skill runner
│   ├── generate-icons.mjs  dependency-free PNG icon generator
│   └── lib/text.mjs        shared ticker/sentiment helpers
├── skill/                  the full Serenity Skill (MIT, from muxuuu/serenity-skill)
│   ├── SKILL.md            methodology + behavior contract
│   ├── references/         evidence ladder, workflows, market playbooks…
│   ├── assets/             thesis template, scorecard JSON, prompt pack
│   ├── examples/           end-to-end demo analyses
│   └── scripts/            serenity_scorecard.py, validate_skill.py
└── src/
    ├── components/         Dashboard, TickerTable, AnalysisPanel, Charts…
    ├── components/ui/      shadcn-style primitives (button, card, tabs…)
    ├── lib/serenity/       scorecard + knowledge base + engine
    └── hooks/useData.ts    data loading with offline awareness
```

## Run locally

Requires Node 20+.

```bash
npm install
npm run process        # build mentions.json from the bundled tweets.json
npm run dev            # http://localhost:5173/SerenityStock/
```

Production build & preview:

```bash
npm run build          # type-checks, builds to dist/, generates SW + manifest
npm run preview        # serves dist/ at http://localhost:4173/SerenityStock/
```

Run the scraper locally (needs a Playwright browser):

```bash
npx playwright install chromium
npm run scrape         # updates public/data/tweets.json
npm run process        # rebuild mentions.json
```

Run the Claude-API deep analysis locally (optional):

```bash
export ANTHROPIC_API_KEY=sk-ant-...
npm run analyze        # writes public/data/analyses.json for the top tickers
```

Or run everything: `npm run pipeline`.

## Deploy to GitHub Pages

1. Push this repository to GitHub.
2. **Settings → Pages → Source: GitHub Actions.**
3. Push to `main` (or run the *Deploy to GitHub Pages* workflow manually).
   The site appears at `https://<user>.github.io/<repo>/`.
4. Optional: add an `ANTHROPIC_API_KEY` repository secret
   (**Settings → Secrets and variables → Actions**) to enable Claude-powered
   analyses in the daily pipeline.
5. The *Update data* workflow runs daily at 06:30 UTC (or on demand via *Run
   workflow*); its data commit automatically triggers a Pages redeploy.

The Vite `base` defaults to `/SerenityStock/` and is set from the repo name in
CI. For a custom domain or a root site, build with `BASE_PATH=/ npm run build`.

## Customize

| What | Where |
|---|---|
| Tracked account | `SERENITY_HANDLE` env var for `scripts/scrape.mjs` (also update the workflow + UI copy) |
| Scrape depth / retention | `SCROLL_ROUNDS`, `MAX_TWEETS` env vars |
| Ticker blacklist & sentiment lexicon | `scripts/lib/text.mjs` |
| Analysis knowledge base | `src/lib/serenity/knowledge.ts` — add tickers with layer, factors (0–5), penalties, evidence, risks |
| Chinese edition | `src/lib/serenity/knowledge.zh.ts` (`npm test` fails if it falls behind the English) |
| Lessons, glossary, filing walkthrough, cases | `src/lib/learn/` |
| Theme scans | `src/lib/serenity/themes.ts` — add themes with keywords, ranked layers, candidates, risks |
| Scorecard weights | `src/lib/serenity/scorecard.ts` (keep in sync with `skill/scripts/serenity_scorecard.py`) |
| How many tickers get API analysis | `ANALYZE_TOP_N` env var for `scripts/analyze.mjs` |
| Theme | CSS variables in `src/index.css`, Tailwind tokens in `tailwind.config.js` |
| Schedule | cron in `.github/workflows/update-data.yml` |

## Scraper reliability notes

- Playwright loads the real profile page with human-ish scroll pacing; if X
  blocks or changes markup, the scraper falls back to the public **syndication
  endpoint** used by embedded timelines.
- If both methods fail, the run exits **without touching existing data** — the
  site keeps serving the last good dataset.
- New tweets are merged and deduped by ID; stats refresh on re-scrape; storage
  is capped at 500 tweets.
- Scraping X may violate its Terms of Service and can break at any time; use
  respectfully, keep the daily cadence, and prefer the official API if you have
  access.

## The Serenity Skill integration

The complete skill lives in [`skill/`](skill/) (MIT license, attribution in
`skill/LICENSE`). It is used in three ways:

1. **In-app simulated engine** — `src/lib/serenity/` implements the skill's
   research workflow shape (chain → scarce layer → evidence → risks → next
   checks) and ports the bottleneck scorecard math exactly:
   `Σ(rating/5 × weight) − 2 × penalties`, clamped 0–100, with the same verdict
   thresholds (85/70/55).
2. **Claude API runner** — `scripts/analyze.mjs` loads `SKILL.md` plus the
   evidence-ladder and deep-research references as the system prompt and asks
   Claude for a structured single-company challenge per top ticker.
3. **Learn tab** — teaches the method and shows the scorecard weights.

## License

- App code: MIT.
- `skill/` contents: MIT, © the serenity-skill authors
  ([muxuuu/serenity-skill](https://github.com/muxuuu/serenity-skill)).
- Not affiliated with @aleabitoreddit or X Corp.
