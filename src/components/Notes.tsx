import { useRef, useState } from "react";
import { Download, NotebookPen, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { Term } from "@/components/Term";
import { useNotes } from "@/hooks/useNotes";
import { useFilings } from "@/lib/filingsContext";
import { dayLabel, isoDay, lastResults, nextResults, resultsLabel } from "@/lib/company/calendar";
import { isCheckable, loadNotes, mergeNotes, noteDue, parseNotes, saveNotes, type Verdict, type WatchNote } from "@/lib/company/notes";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const area =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-base leading-relaxed placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

const VERDICTS: { id: Verdict; zh: string; en: string; tone: string }[] = [
  { id: "holds", zh: "理由还成立", en: "Still holds", tone: "text-bullish" },
  { id: "unsure", zh: "说不准", en: "Not sure", tone: "text-yellow-300" },
  { id: "wrong", zh: "我想错了", en: "I was wrong", tone: "text-bearish" },
];

/** Write or edit why you follow a company. */
export function NoteEditor({ ticker, onClose, suggestions }: { ticker: string; onClose: () => void; suggestions?: string[] }) {
  const { tx } = useI18n();
  const { notes, put } = useNotes();
  const existing = notes.find((n) => n.ticker === ticker);
  const [why, setWhy] = useState(existing?.why ?? "");
  const [wrongIf, setWrongIf] = useState(existing?.wrongIf ?? "");
  const [failed, setFailed] = useState(false);
  const vague = wrongIf.trim().length > 3 && !isCheckable(wrongIf);
  function save() {
    const n: WatchNote = { ticker, created: existing?.created ?? isoDay(new Date()), checks: existing?.checks ?? [], why: why.trim(), wrongIf: wrongIf.trim() };
    if (put(n)) onClose();
    else setFailed(true);
  }
  return (
    <Sheet title={tx(`我对 $${ticker} 的想法`, `My notes on $${ticker}`)} onClose={onClose}>
      <label className="mb-1.5 mt-2 block text-[15px] font-medium" htmlFor="note-why">{tx("我为什么关注它？", "Why am I following it?")}</label>
      <textarea id="note-why" rows={3} className={area} value={why} onChange={(e) => setWhy(e.target.value)} placeholder={tx("用一两句话，写给三个月后的自己", "A sentence or two, for yourself in three months")} />
      <label className="mb-1.5 mt-4 block text-[15px] font-medium" htmlFor="note-wrong">
        <Term id="falsify">{tx("看到什么，我就承认想错了？", "What would make me admit I was wrong?")}</Term>
      </label>
      <textarea id="note-wrong" rows={3} className={area} value={wrongIf} onChange={(e) => setWrongIf(e.target.value)} placeholder={tx("例如：未来两季毛利率连续低于 50%", "e.g. gross margin below 50% for two quarters")} />
      {vague && <p className="mt-2 text-sm leading-relaxed text-yellow-300">{tx("这一条以后不容易查证。加一个数字或期限会更好。", "This will be hard to check later. A number or a deadline would help.")}</p>}
      {!wrongIf && suggestions && suggestions.length > 0 && (
        <div className="mt-2">
          <p className="mb-1 text-[13px] text-muted-foreground">{tx("可以从这些风险改写：", "Start from one of these risks:")}</p>
          {suggestions.slice(0, 3).map((s) => (
            <button key={s} onClick={() => setWrongIf(s)} className="block min-h-10 w-full py-1.5 text-left text-sm leading-relaxed text-accent">{s}</button>
          ))}
        </div>
      )}
      {failed && <p role="alert" className="mt-3 text-sm text-bearish">{tx("浏览器不让保存，可能是无痕模式或空间已满。", "The browser refused to save. It may be private mode or out of space.")}</p>}
      <Button className="mt-5 h-12 w-full" onClick={save} disabled={!why.trim() || !wrongIf.trim()}>{tx("保存", "Save")}</Button>
      <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{tx("只存在这个浏览器里，别人看不到。换手机前请先导出备份。", "Stored only in this browser. Export a backup before changing phones.")}</p>
    </Sheet>
  );
}

function CheckForm({ note, onDone }: { note: WatchNote; onDone: () => void }) {
  const { tx, lang } = useI18n();
  const { put } = useNotes();
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [text, setText] = useState("");
  return (
    <div className="mt-3 rounded-xl bg-muted/50 p-4">
      <p className="mb-2 text-[15px] font-medium">{tx("对照当初写的，现在怎么看？", "Against what you wrote, how does it look now?")}</p>
      <div className="grid grid-cols-3 gap-2">
        {VERDICTS.map((v) => (
          <button key={v.id} onClick={() => setVerdict(v.id)} aria-pressed={verdict === v.id} className={cn("min-h-11 rounded-lg border px-2 text-sm", verdict === v.id ? "border-accent bg-accent/10 font-medium" : "border-border")}>
            {v[lang]}
          </button>
        ))}
      </div>
      <textarea rows={2} className={cn(area, "mt-3")} value={text} onChange={(e) => setText(e.target.value)} aria-label={tx("依据是什么", "What is this based on")} placeholder={tx("依据是什么？写下看到的数字", "Based on what? Note the number you saw")} />
      <Button
        className="mt-3 h-11 w-full"
        disabled={!verdict}
        onClick={() => {
          put({ ...note, checks: [...note.checks, { date: isoDay(new Date()), verdict: verdict!, text: text.trim() }] });
          onDone();
        }}
      >
        {tx("记下来", "Record it")}
      </Button>
    </div>
  );
}

export function NotesList({ onAnalyze }: { onAnalyze: (t: string) => void }) {
  const { tx, lang } = useI18n();
  const { notes, remove } = useNotes();
  const filings = useFilings();
  const today = isoDay(new Date());
  const [editing, setEditing] = useState<string | null>(null);
  const [checking, setChecking] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const rows = notes
    .map((n) => ({ n, due: noteDue(n, lastResults(n.ticker, filings), today) }))
    .sort((a, b) => Number(!!b.due) - Number(!!a.due) || a.n.ticker.localeCompare(b.n.ticker));

  function exportNotes() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ app: "SerenityStock", exported: today, notes }, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `serenity-notes-${today}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function importNotes(f: File | undefined) {
    if (!f) return;
    const got = parseNotes(await f.text());
    if (!got.length) return setMessage(tx("这个文件里没有找到笔记。请选之前导出的文件。", "No notes in that file. Choose one exported from here."));
    saveNotes(mergeNotes(loadNotes(), got));
    setMessage(tx(`已导入 ${got.length} 条笔记。`, `Imported ${got.length} notes.`));
  }

  return (
    <div>
      {rows.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-5">
          <NotebookPen className="mb-3 h-6 w-6 text-accent" />
          <p className="text-[15px] font-medium">{tx("先写下理由，再看结果", "Write the reason first, then see what happens")}</p>
          <p className="mb-4 mt-1 text-sm leading-relaxed text-muted-foreground">
            {tx("打开任何一家公司的分析，点“记下我的想法”。财报出来后，这里会提醒你回来对照。", "Open any company and tap “Note my view”. After its next results, this page reminds you to compare.")}
          </p>
          <Button className="h-11" onClick={() => onAnalyze("COHR")}>{tx("拿 COHR 试试", "Try it with COHR")}</Button>
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map(({ n, due }) => {
            const next = nextResults(n.ticker, filings, today);
            return (
              <li key={n.ticker} className={cn("rounded-xl border bg-card p-4", due ? "border-yellow-500/50" : "border-border")}>
                <div className="flex items-baseline justify-between gap-3">
                  <button onClick={() => onAnalyze(n.ticker)} className="text-lg font-semibold text-accent">${n.ticker}</button>
                  <span className="text-[13px] text-muted-foreground">{tx("写于 ", "since ")}{dayLabel(n.created, lang)}</span>
                </div>
                {due && (
                  <p className="mt-1 text-sm text-yellow-300">
                    {due === "results" ? tx("新财报出来了，该回来对照。", "New results are out. Time to compare.") : tx("已经超过一季没看，该回来对照。", "More than a quarter since you looked. Time to compare.")}
                  </p>
                )}
                <p className="mt-2 whitespace-pre-line break-words text-[15px] leading-relaxed">{n.why}</p>
                <p className="mt-2 break-words text-[15px] leading-relaxed">
                  <span className="text-muted-foreground">{tx("我会认错，如果：", "I am wrong if: ")}</span>
                  {n.wrongIf}
                </p>
                {n.checks.length > 0 && (
                  <ol className="mt-3 space-y-2 border-t border-border/70 pt-3">
                    {[...n.checks].reverse().map((c, i) => {
                      const v = VERDICTS.find((x) => x.id === c.verdict)!;
                      return (
                        <li key={`${c.date}-${i}`} className="text-sm leading-relaxed">
                          <span className="text-muted-foreground">{dayLabel(c.date, lang)}</span> <span className={cn("font-medium", v.tone)}>{v[lang]}</span>
                          {c.text && <span className="block break-words">{c.text}</span>}
                        </li>
                      );
                    })}
                  </ol>
                )}
                {next && <p className="mt-3 text-[13px] text-muted-foreground">{tx("下次财报：", "Next results: ")}{resultsLabel(next, lang)}</p>}
                {checking === n.ticker ? (
                  <CheckForm note={n} onDone={() => setChecking(null)} />
                ) : (
                  <div className="mt-2 flex flex-wrap items-center gap-x-5">
                    <button onClick={() => setChecking(n.ticker)} className="min-h-11 text-sm font-medium text-accent">{tx("回来对照", "Compare now")}</button>
                    <button onClick={() => setEditing(n.ticker)} className="min-h-11 text-sm text-muted-foreground">{tx("修改", "Edit")}</button>
                    <button
                      onClick={() => (confirm === n.ticker ? remove(n.ticker) : setConfirm(n.ticker))}
                      onBlur={() => setConfirm(null)}
                      className={cn("min-h-11 text-sm", confirm === n.ticker ? "text-bearish" : "text-muted-foreground")}
                    >
                      {confirm === n.ticker ? tx("确定删除？", "Delete it?") : tx("删除", "Delete")}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {rows.length > 0 && (
          <Button variant="outline" className="h-11" onClick={exportNotes}><Download className="h-4 w-4" />{tx("导出备份", "Export")}</Button>
        )}
        <Button variant="outline" className="h-11" onClick={() => file.current?.click()}><Upload className="h-4 w-4" />{tx("导入", "Import")}</Button>
        <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { void importNotes(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      <p role="status" className="mt-2 text-sm text-muted-foreground">{message}</p>
      {editing && <NoteEditor ticker={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
