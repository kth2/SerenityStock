import { useCallback, useEffect, useState } from "react";
import { loadNotes, NOTES_EVENT, saveNotes, type WatchNote } from "@/lib/company/notes";

export function useNotes() {
  const [notes, setNotes] = useState<WatchNote[]>(loadNotes);
  useEffect(() => {
    const sync = () => setNotes(loadNotes());
    window.addEventListener(NOTES_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(NOTES_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const put = useCallback((n: WatchNote) => saveNotes([n, ...loadNotes().filter((x) => x.ticker !== n.ticker)]), []);
  const remove = useCallback((ticker: string) => saveNotes(loadNotes().filter((x) => x.ticker !== ticker)), []);
  return { notes, put, remove };
}
