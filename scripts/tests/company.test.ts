import { nextResults, profileFreshness, resultsLabel } from "@/lib/company/calendar";
import { isCheckable, mergeNotes, noteDue, parseNotes, type WatchNote } from "@/lib/company/notes";
import { reviewDue, tally } from "@/lib/marketmind/review";
import { KNOWLEDGE } from "@/lib/serenity/knowledge";
import { runQuery } from "@/lib/serenity/engine";
import { localizeResult } from "@/lib/serenity/localize";
import { CASES, WALKTHROUGH } from "@/lib/learn/advanced";
import { matchTheme } from "@/lib/serenity/themes";
let pass = 0, fail = 0;
const ok = (n: string, c: boolean, x: unknown = "") => { if (c) pass++; else { fail++; console.log(`  ✗ ${n}`, x); } };
const today = "2026-12-30";
const F = (o: any) => ({ updatedAt: "", companies: { COHR: { lastResults: null, nextResults: null, ...o } } }) as any;

ok("SEC pattern date wins", nextResults("COHR", F({ nextResults: "2027-02-03", lastResults: "2026-11-04" }), today)?.basis === "pattern");
ok("rough fallback from last results", nextResults("AAOI", null, today)?.date === "2027-02-11", nextResults("AAOI", null, today));
ok("no data, no date", nextResults("ZZZZ", null, today) === null);
ok("no rough guess where the pattern is unreliable", nextResults("ASML", null, today) === null && nextResults("CAMT", null, today) === null && nextResults("TSM", null, today) === null);
ok("past dates disappear", nextResults("AAOI", null, "2027-04-01") === null);
ok("rough label is not a day", resultsLabel(nextResults("AAOI", null, today)!, "zh") === "约 2027年2月中旬", resultsLabel(nextResults("AAOI", null, today)!, "zh"));
ok("every profile checked", Object.keys(KNOWLEDGE).every((t) => !profileFreshness(t, null, today)!.unchecked));
for (const [t, k] of Object.entries(KNOWLEDGE)) for (const e of k.evidence)
  ok(`${t} evidence is sourced and dated`, !!e.url?.startsWith("https://") && /^\d{4}-\d{2}-\d{2}$/.test(e.asOf ?? "") && e.strength !== "social", e.claim);
ok("checked profile is fresh", !profileFreshness("NBIS", null, today)!.outdated);
ok("newer results make it outdated", profileFreshness("NBIS", { updatedAt: "", companies: { NBIS: { lastResults: "2027-02-12" } } } as any, "2027-02-13")!.outdated);

const n: WatchNote = { ticker: "COHR", created: "2026-10-01", why: "w", wrongIf: "x", checks: [] };
ok("due after results", noteDue(n, "2026-11-04", today) === "results");
ok("not due once compared", noteDue({ ...n, checks: [{ date: "2026-11-05", verdict: "holds", text: "" }] }, "2026-11-04", today) === null);
ok("due after a quarter", noteDue({ ...n, created: "2026-09-01" }, null, today) === "quarter");
ok("bad imports dropped", parseNotes('[{"ticker":"<b>"},{"ticker":"A","created":"x","why":"","wrongIf":"","checks":[]}]').length === 0 && parseNotes("nope").length === 0);
ok("export format round-trips", parseNotes(JSON.stringify({ app: "SerenityStock", notes: [n] })).length === 1);
ok("merge keeps longer history", mergeNotes([n], [{ ...n, checks: [{ date: today, verdict: "wrong", text: "" }] }])[0].checks.length === 1);
ok("vague condition spotted", !isCheckable("基本面变差") && isCheckable("连续两季毛利率低于 50%") && !isCheckable("if things get worse") && isCheckable("margin below 50%"));
ok("review due at 30 days", reviewDue("2026-11-29T00:00:00Z", false, Date.parse(today)) && !reviewDue("2026-12-10T00:00:00Z", false, Date.parse(today)) && !reviewDue("2026-01-01", true, Date.parse(today)));
ok("tally", tally([{ date: "", closest: "bear", lesson: "" }]).bear === 1);

for (const [t, k] of Object.entries(KNOWLEDGE)) {
  if (!k.reviewed) continue;
  ok(`${t}: every claim linked and dated`, k.evidence.every((e) => /^https:\/\//.test(e.url ?? "") && /^\d{4}-\d\d-\d\d$/.test(e.asOf ?? "") && e.asOf! <= k.reviewed!));
  const zh = localizeResult(runQuery(`$${t}`, new Map()), "zh") as any;
  ok(`${t}: link survives translation, chain marks it`, zh.evidence[0].url === k.evidence[0].url && zh.chain.some((c: any) => c.layer.includes("◀")) && zh.chain.every((c: any) => /[\u4e00-\u9fff]/.test(c.layer)), zh.chain);
}
for (const [q, id] of [["太空", "space"], ["卫星频谱", "space"], ["磷化铟", "materials"], ["先进封装", "packaging"], ["CoWoS", "packaging"], ["光互连", "optics"], ["robotics", "robotics"], ["data center power", "power"], ["HBM", "memory"]] as const)
  ok(`"${q}" → ${id}`, matchTheme(q)?.id === id, matchTheme(q)?.id);
ok("lesson links", [WALKTHROUGH.url, ...CASES.flatMap((c) => c.links.map((l) => l.url))].every((u) => u.startsWith("https://")));
console.log(`\n${pass} passed, ${fail} failed\n`);
if (fail) process.exit(1);
