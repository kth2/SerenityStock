#!/usr/bin/env node
import { filingUrl, keyFigures, latestReports, nextResults, rows } from "../lib/filings.mjs";
let pass = 0, fail = 0;
const ok = (n, c, x = "") => { if (c) pass++; else { fail++; console.log(`  ✗ ${n}`, x); } };
const recent = (list) => ({ filings: { recent: {
  accessionNumber: list.map((x, i) => x.accn ?? `0000000000-26-${String(i).padStart(6, "0")}`),
  form: list.map((x) => x.form), filingDate: list.map((x) => x.filed), reportDate: list.map((x) => x.period ?? ""),
  primaryDocument: list.map(() => "d.htm"), items: list.map((x) => x.items ?? "") } } });

ok("url drops dashes and leading zeros", filingUrl("0000123", "0001-26-000009", "a.htm") === "https://www.sec.gov/Archives/edgar/data/123/000126000009/a.htm");
{
  const l = rows(recent([{ form: "10-K", filed: "2026-02-20", period: "2025-12-31" }, { form: "10-Q", filed: "2026-11-05", period: "2026-09-30" }, { form: "4", filed: "2026-12-01" }]));
  const r = latestReports(1, l);
  ok("finds annual and quarterly", r.annual.filed === "2026-02-20" && r.quarterly.period === "2026-09-30");
}
{
  const e = (filed, items = "2.02,9.01") => ({ form: "8-K", filed, items });
  const l = rows(recent([e("2026-11-05"), e("2026-08-06"), e("2026-05-07"), e("2026-02-26"), e("2025-11-06"), e("2026-10-20", "5.02")]));
  const n = nextResults(l, "2026-12-30");
  ok("next = same quarter last year + 52 weeks", n.last === "2026-11-05" && n.next === "2027-02-25", n);
  ok("a passed estimate is not shown", nextResults(l, "2027-03-10").next === null);
  ok("too little history gives no estimate", nextResults(l.slice(0, 2), "2026-12-30").next === null);
  const pre = rows(recent([e("2026-11-05"), e("2026-10-15"), e("2026-08-06"), e("2026-05-07"), e("2026-02-26")]));
  ok("pre-announcement is not a separate quarter", nextResults(pre, "2026-12-30").next === "2027-02-25", nextResults(pre, "2026-12-30"));
}
{
  const f = (start, end, val, filed = "2026-11-05") => ({ start, end, val, filed });
  const facts = { facts: { "us-gaap": {
    Revenues: { units: { USD: [f("2018-07-01", "2018-09-30", 5)] } },
    RevenueFromContractWithCustomerExcludingAssessedTax: { units: { USD: [
      f("2026-07-01", "2026-09-30", 150), f("2026-01-01", "2026-09-30", 400), f("2025-07-01", "2025-09-30", 100, "2025-11-05"), f("2025-07-01", "2025-09-30", 120, "2026-11-05")] } },
    CostOfRevenue: { units: { USD: [f("2026-07-01", "2026-09-30", 90)] } },
    WeightedAverageNumberOfDilutedSharesOutstanding: { units: { shares: [f("2026-07-01", "2026-09-30", 110), f("2025-07-01", "2025-09-30", 100)] } },
    RevenueRemainingPerformanceObligation: { units: { USD: [{ end: "2026-09-30", val: 900, filed: "2026-11-05" }] } } } } };
  const k = keyFigures(facts, "2026-12-30");
  ok("uses the current revenue tag and the quarter, not year to date", k.revenue.value === 150 && k.revenue.span === "quarter", k.revenue);
  ok("growth uses the restated figure", k.revenue.yoy === 25, k.revenue);
  ok("margin from cost when gross profit is absent", k.grossMargin.value === 40);
  ok("share growth", k.shares.yoy === 10);
  ok("remaining obligations", k.rpo.value === 900);
  ok("stale facts are dropped", keyFigures(facts, "2028-12-30").revenue === null);
  ok("empty facts are safe", keyFigures({ facts: {} }, "2026-12-30").revenue === null);
}
{
  const f = (start, end, val, filed = "2026-11-05") => ({ start, end, val, filed });
  const g = (o, gaap = "us-gaap") => ({ facts: { [gaap]: o } });
  const part = g({
    RevenueFromContractWithCustomerExcludingAssessedTax: { units: { USD: [f("2026-07-01", "2026-09-30", 200), f("2025-07-01", "2025-09-30", 7)] } },
    Revenues: { units: { USD: [f("2026-07-01", "2026-09-30", 300), f("2025-07-01", "2025-09-30", 240)] } } });
  ok("total revenue beats one line of business", keyFigures(part, "2026-12-30").revenue.yoy === 25, keyFigures(part, "2026-12-30").revenue);
  part.facts["us-gaap"].CostOfRevenue = { units: { USD: [f("2026-07-01", "2026-09-30", 100)] } };
  ok("no margin from a partial cost", keyFigures(part, "2026-12-30").grossMargin === null);
  const q4 = g({ Revenues: { units: { USD: [f("2025-10-01", "2026-09-30", 1000), f("2025-10-01", "2026-06-30", 650), f("2026-04-01", "2026-06-30", 250)] } } });
  const r = keyFigures(q4, "2026-12-30").revenue;
  ok("fourth quarter derived from the year", r.value === 350 && r.end === "2026-09-30" && r.span === "quarter", r);
  ok("currency follows the filer", keyFigures(g({ Revenues: { units: { EUR: [f("2025-01-01", "2025-12-31", 30)] } } }), "2026-12-30").currency === "EUR");
  const ipo = g({ Revenues: { units: { USD: [f("2026-07-01", "2026-09-30", 1)] } }, WeightedAverageNumberOfDilutedSharesOutstanding: { units: { shares: [f("2026-07-01", "2026-09-30", 400), f("2025-07-01", "2025-09-30", 100)] } } });
  ok("a listing is not shown as dilution", keyFigures(ipo, "2026-12-30").shares.yoy === null);
}
console.log(`\n${pass} passed, ${fail} failed\n`);
if (fail) process.exit(1);
