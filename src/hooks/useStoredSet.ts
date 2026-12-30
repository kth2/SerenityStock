import { useCallback, useState } from "react";

function read(key: string): Set<string> {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "[]");
    return new Set(Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);
  } catch {
    return new Set();
  }
}

/** A small set of ids remembered in this browser (read lessons, done checks). */
export function useStoredSet(key: string) {
  const [set, setSet] = useState(() => read(key));
  const toggle = useCallback(
    (id: string, on?: boolean) => {
      // Re-read first: another mounted view may have written since.
      const next = read(key);
      if (on ?? !next.has(id)) next.add(id);
      else next.delete(id);
      try {
        localStorage.setItem(key, JSON.stringify([...next]));
      } catch {
        /* private mode: keep it for this visit only */
      }
      setSet(next);
    },
    [key],
  );
  return [set, toggle] as const;
}
