// Looking back at a simulation a month later. The reader judges which case came
// closest; the price since then is shown as context, not as the verdict.

export type CaseId = "bull" | "base" | "bear" | "none";
export interface SimReview {
  date: string;
  closest: CaseId;
  lesson: string;
}
export const REVIEW_AFTER_DAYS = 30;
const KEY = "serenity.simReviews.v1";

export function loadReviews(): Record<string, SimReview> {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
export function saveReview(id: string, r: SimReview): Record<string, SimReview> {
  const next = { ...loadReviews(), [id]: r };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* kept for this visit only */
  }
  return next;
}

export const daysSince = (iso: string, now: number) => Math.floor((now - Date.parse(iso)) / 86_400_000);
export const reviewDue = (createdAt: string, reviewed: boolean, now: number) =>
  !reviewed && daysSince(createdAt, now) >= REVIEW_AFTER_DAYS;

export function tally(reviews: SimReview[]) {
  const t: Record<CaseId, number> = { bull: 0, base: 0, bear: 0, none: 0 };
  for (const r of reviews) if (r.closest in t) t[r.closest]++;
  return t;
}
