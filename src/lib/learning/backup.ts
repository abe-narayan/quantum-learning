/**
 * Progress backup: every `studyquantum:` key in this origin's localStorage,
 * written to a file the reader keeps, and read back from one.
 *
 * Without an account the browser is the only record of a reader's work, and
 * browsers do delete it: whole-origin eviction under storage pressure,
 * and Safari's seven-day cap on script-written storage for a site the reader
 * has not visited (MDN, "Storage quotas and eviction criteria"). A file is
 * also the only way to move progress to another device.
 *
 * The format is versioned and the importer is strict about it. It accepts
 * only keys under the prefixes this site writes, only string values that
 * parse as JSON in the shape the stores read, and refuses anything else
 * outright rather than importing half a file.
 */
import { dayFromString, dayOf } from "./days";
import { FINISHED_KEY } from "./meter";
import { WHY_MAX, WHY_PREFIX } from "./practice";
import { PREFS_KEY } from "./prefs";
import { isRecentShape, RECENT_KEY } from "./recent";
import { isSavedShape, SAVED_PREFIX } from "./saved";
import {
  historyDays,
  LESSON_PREFIX,
  parseStudyDays,
  PROBLEM_PREFIX,
  serializeStudyDays,
  STUDY_DAYS_KEY,
  studyTimes,
} from "./streak";

export { LESSON_PREFIX, PROBLEM_PREFIX };

export const BACKUP_FORMAT = "studyquantum-progress";
export const BACKUP_VERSION = 1;

export type Backup = {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  entries: Record<string, string>;
};

export function allowed(key: string): boolean {
  return (
    key.startsWith(LESSON_PREFIX) ||
    key.startsWith(PROBLEM_PREFIX) ||
    key.startsWith(SAVED_PREFIX) ||
    key.startsWith(WHY_PREFIX) ||
    key === PREFS_KEY ||
    key === STUDY_DAYS_KEY ||
    key === FINISHED_KEY ||
    key === RECENT_KEY
  );
}

/** Reads every exportable key from `storage`. */
export function collectBackup(storage: Storage, now: Date): Backup {
  const entries: Record<string, string> = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key || !allowed(key)) continue;
    const value = storage.getItem(key);
    if (value !== null) entries[key] = value;
  }
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: now.toISOString(), entries };
}

export type ImportResult = { ok: true; written: number } | { ok: false; reason: string };

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * Whether a parsed entry has the shape the stores read back. A well-formed
 * JSON value of the wrong shape would otherwise be accepted here and then
 * quietly discarded (or worse, trusted) by the store, so it is refused up
 * front, while nothing has been written.
 */
function hasExpectedShape(key: string, value: unknown): boolean {
  if (key === STUDY_DAYS_KEY) {
    return Array.isArray(value) && value.every((d) => typeof d === "string" && dayFromString(d) !== null);
  }
  if (key === RECENT_KEY) return isRecentShape(value);
  if (!isRecord(value)) return false;
  if (key === FINISHED_KEY) return Object.values(value).every((n) => Number.isInteger(n) && (n as number) > 0);
  if (key.startsWith(SAVED_PREFIX)) return isSavedShape(value);
  if (key.startsWith(WHY_PREFIX)) {
    return typeof value.text === "string" && value.text.length <= WHY_MAX && Number.isFinite(value.at);
  }
  if (key.startsWith(LESSON_PREFIX)) {
    const at = value.completedAt;
    return typeof value.completed === "boolean" && (at === undefined || at === null || (typeof at === "number" && Number.isFinite(at)));
  }
  if (key.startsWith(PROBLEM_PREFIX)) {
    return (
      Array.isArray(value.attempts) &&
      value.attempts.every(
        (a) => isRecord(a) && typeof a.timestamp === "number" && Number.isFinite(a.timestamp) && typeof a.status === "string"
      )
    );
  }
  return true; // preferences: any plain object; parsePrefs defaults each field
}

/**
 * Validates `text` completely, then writes every entry, all or nothing. Keys
 * already in storage that the file does not mention are left alone; keys it
 * does mention are replaced, since the file is the copy the reader chose to
 * restore. Study days are the exception: a day studied stays studied, so the
 * file's days are added to this browser's. If the browser refuses a write
 * part-way (quota, blocked storage), every key touched so far is put back, so
 * the reader is never left with half of a restore mixed into what they had.
 */
export function importBackup(storage: Storage, text: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, reason: "That file is not a StudyQuantum progress file (it is not valid JSON)." };
  }
  const backup = parsed as Partial<Backup>;
  if (!backup || typeof backup !== "object" || backup.format !== BACKUP_FORMAT) {
    return { ok: false, reason: "That file is not a StudyQuantum progress file." };
  }
  if (backup.version !== BACKUP_VERSION) {
    return { ok: false, reason: `That file is version ${String(backup.version)}, and this site reads version ${BACKUP_VERSION}.` };
  }
  const entries = backup.entries;
  if (!isRecord(entries) || Object.keys(entries).length === 0) {
    return { ok: false, reason: "That file has no progress in it." };
  }
  for (const [key, value] of Object.entries(entries)) {
    if (!allowed(key) || typeof value !== "string") {
      return { ok: false, reason: `That file contains an entry this site does not write (${key}).` };
    }
    let inner: unknown;
    try {
      inner = JSON.parse(value);
    } catch {
      return { ok: false, reason: `That file has a damaged entry (${key}).` };
    }
    if (!hasExpectedShape(key, inner)) {
      return { ok: false, reason: `That file has a damaged entry (${key}).` };
    }
  }

  const touched: { key: string; previous: string | null }[] = [];
  try {
    const writes = { ...entries };
    const days = studyDaysAfter(storage, writes as Record<string, string>);
    delete writes[STUDY_DAYS_KEY];
    if (days.size > 0) writes[STUDY_DAYS_KEY] = serializeStudyDays(days);
    for (const [key, value] of Object.entries(writes)) {
      touched.push({ key, previous: storage.getItem(key) });
      storage.setItem(key, value as string);
    }
  } catch {
    let restored = true;
    for (const { key, previous } of touched.reverse()) {
      try {
        if (previous === null) storage.removeItem(key);
        else storage.setItem(key, previous);
      } catch {
        restored = false;
      }
    }
    return {
      ok: false,
      reason: restored
        ? "This browser would not save the progress (storage is full or blocked). Nothing was changed."
        : "This browser would not save the progress (storage is full or blocked), and some entries could not be put back as they were.",
    };
  }
  return { ok: true, written: Object.keys(entries).length };
}

/** This browser's study days and the file's. A file made before days were
 *  recorded has them worked out from its progress. */
function studyDaysAfter(storage: Storage, entries: Record<string, string>): Set<number> {
  const days = parseStudyDays(storage.getItem(STUDY_DAYS_KEY)) ?? historyDays(storage);
  const fromFile =
    parseStudyDays(entries[STUDY_DAYS_KEY] ?? null) ??
    Object.entries(entries).flatMap(([key, value]) => studyTimes(key, JSON.parse(value)).map((t) => dayOf(t)));
  for (const day of fromFile) days.add(day);
  return days;
}

/** Removes everything the site has stored here, the pre-rename keys included:
 *  left behind, they would be copied forward again on the next visit. */
export function clearDevice(...storages: Storage[]): void {
  for (const storage of storages) {
    const keys: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key && /^(studyquantum|quantumlearn):/.test(key)) keys.push(key);
    }
    for (const key of keys) storage.removeItem(key);
  }
}
