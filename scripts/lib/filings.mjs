// Pure helpers behind scripts/filings.mjs: turn SEC "submissions" and
// "companyfacts" JSON into the few dated, linkable numbers the app shows.
// No network here, so scripts/tests/filings.test.mjs can cover it.

const DAY = 86_400_000;
const ANNUAL = new Set(["10-K", "20-F", "40-F"]);
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
const addDays = (iso, n) => new Date(Date.parse(iso) + n * DAY).toISOString().slice(0, 10);

export const cik10 = (cik) => String(cik).padStart(10, "0");

export function filingUrl(cik, accession, doc) {
  const dir = `https://www.sec.gov/Archives/edgar/data/${Number(cik)}/${accession.replace(/-/g, "")}`;
  return doc ? `${dir}/${doc}` : `${dir}/`;
}

/** Column-oriented "recent" filings → rows, newest first. */
export function rows(submissions) {
  const r = submissions?.filings?.recent;
  if (!r?.accessionNumber) return [];
  return r.accessionNumber
    .map((accn, i) => ({
      accn,
      form: r.form[i],
      filed: r.filingDate[i],
      period: r.reportDate?.[i] || null,
      doc: r.primaryDocument?.[i] || "",
      items: r.items?.[i] || "",
    }))
    .sort((a, b) => (a.filed < b.filed ? 1 : a.filed > b.filed ? -1 : 0));
}

const ref = (cik, r) =>
  r ? { form: r.form, filed: r.filed, period: r.period, url: filingUrl(cik, r.accn, r.doc) } : null;

export function latestReports(cik, list) {
  return {
    annual: ref(cik, list.find((r) => ANNUAL.has(r.form))),
    quarterly: ref(cik, list.find((r) => r.form === "10-Q")),
  };
}

/**
 * When will the next results come out? US companies announce with an 8-K
 * carrying item 2.02, so last year's announcement for the same quarter is the
 * best public guide. This is an estimate and is labelled as one.
 */
export function nextResults(list, today) {
  const past = [];
  for (const r of list) {
    if (r.form !== "8-K" || !/\b2\.02\b/.test(r.items)) continue;
    // Several 2.02 filings close together (pre-announcement, then results)
    // describe one quarter; keep the later one.
    if (past.length && days(r.filed, past[past.length - 1]) < 45) continue;
    past.push(r.filed);
  }
  const last = past[0] ?? null;
  if (past.length < 4) return { last, next: null };
  // Same quarter a year ago is the first announcement after (last − 1 year).
  const anchor = addDays(last, -364);
  const candidates = past.filter((d) => days(anchor, d) > 45 && days(anchor, d) < 140).sort();
  if (!candidates.length) return { last, next: null };
  const next = addDays(candidates[0], 364);
  return { last, next: next > today ? next : null };
}

/* ------------------------------ XBRL facts ------------------------------- */

const REVENUE = [
  "RevenueFromContractWithCustomerExcludingAssessedTax",
  "Revenues",
  "RevenueFromContractWithCustomerIncludingAssessedTax",
  "SalesRevenueNet",
  "Revenue", // IFRS
  "RevenueFromContractsWithCustomers", // IFRS
];

function series(facts, names, unit) {
  // Companies switch tags over the years: use whichever reaches furthest. When
  // several reach the same date, the narrower ones cover one line of business
  // (a miner's AI revenue, say), so the largest latest value is the total.
  let best = null;
  for (const taxonomy of ["us-gaap", "ifrs-full"]) {
    for (const name of names) {
      const units = facts?.facts?.[taxonomy]?.[name]?.units;
      const list = units?.[unit];
      if (!list?.length) continue;
      const end = list.reduce((m, x) => (x.end > m ? x.end : m), "");
      const top = Math.max(...list.filter((x) => x.end === end).map((x) => x.val));
      if (!best || end > best.end || (end === best.end && top > best.top)) best = { end, top, list };
    }
  }
  return best?.list ?? [];
}

/** Newest filing wins for each period (later filings carry restatements). */
function dedupe(list, key) {
  const m = new Map();
  for (const x of list) {
    const k = key(x);
    const prev = m.get(k);
    if (!prev || x.filed > prev.filed) m.set(k, x);
  }
  return [...m.values()].sort((a, b) => (a.end < b.end ? 1 : -1));
}

const isQuarter = (x) => x.start && days(x.start, x.end) >= 80 && days(x.start, x.end) <= 100;
const isYear = (x) => x.start && days(x.start, x.end) >= 350 && days(x.start, x.end) <= 380;
const near = (a, b, tol = 10) => Math.abs(days(a, b)) <= tol;
const yearAgo = (list, x) => list.find((y) => near(addDays(x.end, -365), y.end));
const pct = (now, then) => (then > 0 ? Number((((now - then) / then) * 100).toFixed(1)) : null);

/** Revenue with its growth, from the newest quarter (or year if no quarter). */
function flow(facts, names, unit) {
  const all = series(facts, names, unit);
  const q = dedupe(all.filter(isQuarter), (x) => x.end);
  const y = dedupe(all.filter(isYear), (x) => x.end);
  // The fourth quarter is never reported on its own: it is the year minus the
  // first nine months.
  const nine = dedupe(all.filter((x) => x.start && days(x.start, x.end) >= 260 && days(x.start, x.end) <= 285), (x) => x.start);
  for (const yr of y) {
    const n = nine.find((x) => x.start === yr.start);
    if (n && unit !== "shares" && !q.some((x) => near(x.end, yr.end))) q.push({ start: addDays(n.end, 1), end: yr.end, val: yr.val - n.val, filed: yr.filed });
  }
  q.sort((a, b) => (a.end < b.end ? 1 : -1));
  const useQ = q[0] && (!y[0] || q[0].end >= addDays(y[0].end, -100));
  const list = useQ ? q : y;
  return { span: useQ ? "quarter" : "year", list };
}

/** The key figures, each tied to the period it describes. */
export function keyFigures(facts, today) {
  const currency = pickCurrency(facts);
  const out = { currency, revenue: null, grossMargin: null, shares: null, rpo: null, capex: null };

  const rev = flow(facts, REVENUE, currency);
  const r0 = rev.list[0];
  // Older than ~15 months means the company changed how it tags revenue.
  if (r0 && days(r0.end, today) < 460) {
    const prior = yearAgo(rev.list, r0);
    out.revenue = { value: r0.val, end: r0.end, span: rev.span, yoy: prior ? pct(r0.val, prior.val) : null };

    const gp = flow(facts, ["GrossProfit"], currency).list;
    const cost = flow(facts, ["CostOfRevenue", "CostOfGoodsAndServicesSold", "CostOfSales"], currency).list;
    // A company that reports revenue in parts usually reports cost in parts too,
    // and one part's cost against all revenue would overstate the margin.
    const split = REVENUE.some((name) =>
      ["us-gaap", "ifrs-full"].some((tx) =>
        (facts?.facts?.[tx]?.[name]?.units?.[currency] ?? []).some(
          (x) => x.start === r0.start && x.end === r0.end && x.val < r0.val * 0.98,
        ),
      ),
    );
    const marginAt = (x) => {
      if (!x || !x.val) return null;
      const same = (y) => y.end === x.end && y.start === x.start;
      const g = gp.find(same);
      const c = split ? null : cost.find(same);
      const v = g ? g.val / x.val : c ? 1 - c.val / x.val : null;
      return v == null ? null : Number((v * 100).toFixed(1));
    };
    const m = marginAt(r0);
    if (m != null) out.grossMargin = { value: m, end: r0.end, prior: marginAt(prior) };

    const cx = flow(facts, ["PaymentsToAcquirePropertyPlantAndEquipment", "PaymentsToAcquireProductiveAssets"], currency).list;
    const cy = dedupe(series(facts, ["PaymentsToAcquirePropertyPlantAndEquipment", "PaymentsToAcquireProductiveAssets"], currency).filter(isYear), (x) => x.end)[0] ?? cx.find(isYear);
    if (cy && days(cy.end, today) < 560) out.capex = { value: cy.val, end: cy.end, span: "year" };
  }

  const point = (names, unit) => dedupe(series(facts, names, unit).filter((x) => !x.start), (x) => x.end);
  const dei = facts?.facts?.dei?.EntityCommonStockSharesOutstanding?.units?.shares ?? [];
  // Weighted diluted shares cover multi-class companies, which the cover-page
  // count (one row per class) does not.
  const diluted = flow(facts, ["WeightedAverageNumberOfDilutedSharesOutstanding", "WeightedAverageNumberOfSharesOutstandingBasic"], "shares").list;
  const cover = dedupe(dei, (x) => x.end);
  const sh = diluted[0] && days(diluted[0].end, today) < 460 ? diluted : cover;
  if (sh[0] && days(sh[0].end, today) < 460) {
    const prior = yearAgo(sh, sh[0]) ?? sh.find((x) => near(addDays(sh[0].end, -365), x.end, 45));
    // A doubling is a listing, split or conversion, not dilution, and an old
    // annual figure says nothing about today.
    const yoy = prior ? pct(sh[0].val, prior.val) : null;
    const usable = yoy != null && Math.abs(yoy) < 100 && days(sh[0].end, today) < 200;
    out.shares = { value: sh[0].val, end: sh[0].end, yoy: usable ? yoy : null };
  }

  const rpo = point(["RevenueRemainingPerformanceObligation"], currency);
  if (rpo[0] && days(rpo[0].end, today) < 280) {
    const prior = yearAgo(rpo, rpo[0]);
    out.rpo = { value: rpo[0].val, end: rpo[0].end, yoy: prior ? pct(rpo[0].val, prior.val) : null };
  }
  return out;
}

/** The currency of the newest revenue figure (ASML files in euros, TSMC in NT$). */
function pickCurrency(facts) {
  let best = null;
  for (const taxonomy of ["us-gaap", "ifrs-full"]) {
    for (const name of REVENUE) {
      for (const [unit, list] of Object.entries(facts?.facts?.[taxonomy]?.[name]?.units ?? {})) {
        const end = list.reduce((m, x) => (x.end > m ? x.end : m), "");
        if (!best || end > best.end || (end === best.end && list.length > best.n)) best = { unit, end, n: list.length };
      }
    }
  }
  return best?.unit ?? "USD";
}

export function summarize({ ticker, cik, submissions, facts, today }) {
  const list = rows(submissions);
  if (!list.length) return null;
  const { annual, quarterly } = latestReports(cik, list);
  const when = nextResults(list, today);
  return {
    ticker,
    cik: Number(cik),
    name: submissions.name ?? null,
    annual,
    quarterly,
    lastResults: when.last,
    nextResults: when.next,
    figures: facts ? keyFigures(facts, today) : null,
  };
}
