/**
 * The last few lessons opened in this browser, newest first, each with the
 * section the reader had reached. It is what "Back to" on the course pages and
 * the empty search field read. It stays in the browser: sync leaves it out.
 */
export const RECENT_KEY = "studyquantum:recent";
export const RECENT_MAX = 5;

export type Section = { id: string; title: string };
export type Visit = { slug: string; at: number; section?: Section };

function isVisit(value: unknown): value is Visit {
  const v = value as Partial<Visit> | null;
  if (typeof v !== "object" || v === null || typeof v.slug !== "string" || !Number.isFinite(v.at)) return false;
  return v.section === undefined || (typeof v.section?.id === "string" && typeof v.section.title === "string");
}

export function isRecentShape(value: unknown): value is Visit[] {
  return Array.isArray(value) && value.every(isVisit);
}

export function parseRecent(raw: string | null | undefined): Visit[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return isRecentShape(value) ? value.slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
}

/** Moves `slug` to the front. Without a `section` the one already recorded is
 *  kept, so opening a lesson does not forget how far the reader got. */
export function recordVisit(storage: Storage, slug: string, at: number, section?: Section): void {
  const visits = parseRecent(storage.getItem(RECENT_KEY));
  const kept = section ?? visits.find((visit) => visit.slug === slug)?.section;
  const next = [{ slug, at, section: kept }, ...visits.filter((visit) => visit.slug !== slug)];
  storage.setItem(RECENT_KEY, JSON.stringify(next.slice(0, RECENT_MAX)));
}
