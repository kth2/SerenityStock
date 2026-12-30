// The reader's own watch notes: why they follow a company, and what would make
// them change their mind. Kept only in this browser; export makes a backup.

export type Verdict = "holds" | "unsure" | "wrong";
export interface NoteCheck {
  date: string;
  verdict: Verdict;
  text: string;
}
export interface WatchNote {
  ticker: string;
  created: string;
  why: string;
  wrongIf: string;
  checks: NoteCheck[];
}

const KEY = "serenity.notes.v1";
const EVENT = "serenity:notes";
const DAY = 86_400_000;

const isNote = (x: unknown): x is WatchNote => {
  const n = x as WatchNote;
  return (
    !!n && typeof n.ticker === "string" && /^[A-Z.]{1,8}$/.test(n.ticker) &&
    typeof n.created === "string" && !Number.isNaN(Date.parse(n.created)) &&
    typeof n.why === "string" && typeof n.wrongIf === "string" && Array.isArray(n.checks) &&
    n.checks.every((c) => c && typeof c.date === "string" && typeof c.text === "string" && ["holds", "unsure", "wrong"].includes(c.verdict))
  );
};

export function parseNotes(raw: string | null): WatchNote[] {
  try {
    const v = JSON.parse(raw ?? "[]");
    return (Array.isArray(v) ? v : (v?.notes ?? [])).filter(isNote);
  } catch {
    return [];
  }
}

export const loadNotes = (): WatchNote[] => {
  try {
    return parseNotes(localStorage.getItem(KEY));
  } catch {
    return [];
  }
};

/** Returns false when the browser refused to store them. */
export function saveNotes(notes: WatchNote[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(notes));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}
export const NOTES_EVENT = EVENT;

/** Imported notes fill gaps; for the same company the longer history wins. */
export function mergeNotes(mine: WatchNote[], theirs: WatchNote[]): WatchNote[] {
  const m = new Map(mine.map((n) => [n.ticker, n]));
  for (const n of theirs) {
    const have = m.get(n.ticker);
    if (!have || n.checks.length > have.checks.length) m.set(n.ticker, n);
  }
  return [...m.values()];
}

export type Due = "results" | "quarter" | null;

/** Time to look again: new results since the last look, or a quarter gone by. */
export function noteDue(n: WatchNote, lastResults: string | null, today: string): Due {
  const seen = n.checks.at(-1)?.date ?? n.created;
  if (lastResults && lastResults > seen && lastResults <= today) return "results";
  return Date.parse(today) - Date.parse(seen) > 92 * DAY ? "quarter" : null;
}

/** Can this condition be checked later? Looks for a number or a time limit. */
export function isCheckable(text: string): boolean {
  return /\d|[一二两三四五六七八九十]\s*(季|个月|年|成|家|次)|下(一)?季|连续|quarter|month|next year|consecutive|below|above|低于|高于|跌破/i.test(text);
}
