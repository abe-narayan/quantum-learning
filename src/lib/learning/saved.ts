/**
 * Lessons the reader saved for later, and one private note per lesson. One
 * localStorage key per lesson, `studyquantum:saved:<slug>`, so two devices
 * merge lesson by lesson and the newer `updatedAt` wins. A record that is
 * neither saved nor noted is kept: it is how a removal reaches another device.
 *
 * Every function takes the storage, so it can be tested without a browser.
 */
export const SAVED_PREFIX = "studyquantum:saved:";
export const NOTE_MAX = 4000;

export type SavedLesson = { saved: boolean; note: string; updatedAt: number };
export type KeptLesson = SavedLesson & { slug: string };

export const NOT_SAVED: SavedLesson = { saved: false, note: "", updatedAt: 0 };

export function isSavedShape(value: unknown): value is SavedLesson {
  const v = value as Partial<SavedLesson> | null;
  return (
    typeof v === "object" &&
    v !== null &&
    typeof v.saved === "boolean" &&
    typeof v.note === "string" &&
    v.note.length <= NOTE_MAX &&
    typeof v.updatedAt === "number" &&
    Number.isFinite(v.updatedAt)
  );
}

export function parseSaved(raw: string | null | undefined): SavedLesson {
  if (!raw) return NOT_SAVED;
  try {
    const value: unknown = JSON.parse(raw);
    return isSavedShape(value) ? value : NOT_SAVED;
  } catch {
    return NOT_SAVED;
  }
}

/** Saved lessons and noted lessons, the most recently changed first. */
export function keptLessons(storage: Storage): KeptLesson[] {
  const kept: KeptLesson[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(SAVED_PREFIX)) continue;
    const record = parseSaved(storage.getItem(key));
    if (record.saved || record.note.trim()) kept.push({ slug: key.slice(SAVED_PREFIX.length), ...record });
  }
  return kept.sort((a, b) => b.updatedAt - a.updatedAt);
}

const CHANGED = "studyquantum:saved-changed";

/** Changes one lesson's record. False when the browser refused to keep it. */
export function writeSaved(
  storage: Storage,
  slug: string,
  patch: Partial<Pick<SavedLesson, "saved" | "note">>,
  now: number,
): boolean {
  const key = `${SAVED_PREFIX}${slug}`;
  const next: SavedLesson = { ...parseSaved(storage.getItem(key)), ...patch, updatedAt: now };
  next.note = next.note.slice(0, NOTE_MAX);
  try {
    storage.setItem(key, JSON.stringify(next));
  } catch {
    return false;
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CHANGED));
  return true;
}

/** For `useSyncExternalStore`: writes in this tab and in others. */
export function subscribeSaved(onChange: () => void): () => void {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}
