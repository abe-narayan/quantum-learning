// Server only: it holds every lesson and problem slug. Checks what a browser
// sends to be stored.
import { COURSES, PILLARS } from "@/lib/content/curriculum";
import { LESSON_METAS } from "@/lib/content/lessonMeta.generated";
import { LESSON_PREFIX, PROBLEM_PREFIX } from "@/lib/learning/backup";
import { FINISHED_KEY } from "@/lib/learning/meter";
import { WHY_PREFIX } from "@/lib/learning/practice";
import { PREFS_KEY } from "@/lib/learning/prefs";
import { SAVED_PREFIX } from "@/lib/learning/saved";
import { STUDY_DAYS_KEY } from "@/lib/learning/streak";
import { PROBLEM_METAS } from "@/lib/problems/problemMeta.generated";
import { isRecord, mergeProgress, stampUndos } from "./merge";
import type { EmailPrefs, ProgressEntries } from "./types";

export const MAX_SYNC_BYTES = 512 * 1024;
export const MAX_ENTRIES = 1500;

export const knownLessons: ReadonlySet<string> = new Set(LESSON_METAS.map((lesson) => lesson.slug));
export const knownProblems: ReadonlySet<string> = new Set(PROBLEM_METAS.map((problem) => problem.slug));
/** What can be "finished": courses and tracks. */
const knownGroups: ReadonlySet<string> = new Set([...COURSES, ...PILLARS].map((group) => group.slug));

const PER_SLUG = [
  [LESSON_PREFIX, knownLessons],
  [PROBLEM_PREFIX, knownProblems],
  [SAVED_PREFIX, knownLessons],
  [WHY_PREFIX, knownProblems],
] as const;

export function knownKey(key: string): boolean {
  if (key === PREFS_KEY || key === STUDY_DAYS_KEY || key === FINISHED_KEY) return true;
  return PER_SLUG.some(([prefix, slugs]) => key.startsWith(prefix) && slugs.has(key.slice(prefix.length)));
}

export function isTimeZone(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 64 || !/^[A-Za-z][\w+\-/]*$/.test(value)) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export type Refused = { ok: false; error: string; field?: string };

const refused = (error: string, field?: string): Refused => ({ ok: false, error, field });

export function validateSync(
  body: unknown,
  now: number,
): { ok: true; entries: ProgressEntries; timeZone: string | null } | Refused {
  if (!isRecord(body) || !isRecord(body.entries)) return refused("There was no progress to save.");
  const pairs = Object.entries(body.entries);
  if (pairs.length > MAX_ENTRIES) return refused("That is too much to save at once.");

  const known = Object.fromEntries(
    pairs
      .filter(([key]) => knownKey(key))
      .map(([key, value]) =>
        key === FINISHED_KEY && isRecord(value)
          ? [key, Object.fromEntries(Object.entries(value).filter(([slug]) => knownGroups.has(slug)))]
          : [key, value],
      ),
  );
  return {
    ok: true,
    // Merging with nothing puts each entry in canonical form and drops bad ones.
    entries: mergeProgress(stampUndos(known, now), {}),
    timeZone: isTimeZone(body.timeZone) ? body.timeZone : null,
  };
}

export type ProfilePatch = {
  timeZone?: string;
  weeklyGoal?: number;
  emailPrefs?: Partial<EmailPrefs>;
  /** Which screen the email choices were made on. */
  source: "welcome" | "settings";
};

const LISTS = ["progress", "reviews", "lessons"] as const;

export function validateProfile(body: unknown): { ok: true; patch: ProfilePatch } | Refused {
  if (!isRecord(body)) return refused("That request could not be read.");
  const patch: ProfilePatch = { source: body.source === "welcome" ? "welcome" : "settings" };

  if (body.timeZone !== undefined) {
    if (!isTimeZone(body.timeZone)) return refused("Choose a time zone from the list.", "timeZone");
    patch.timeZone = body.timeZone;
  }

  if (body.weeklyGoal !== undefined) {
    const goal = body.weeklyGoal;
    if (typeof goal !== "number" || !Number.isInteger(goal) || goal < 1 || goal > 7) {
      return refused("Choose from 1 to 7 days a week.", "weeklyGoal");
    }
    patch.weeklyGoal = goal;
  }

  if (body.emailPrefs !== undefined) {
    const chosen = body.emailPrefs;
    if (!isRecord(chosen)) return refused("Those email choices could not be read.", "emailPrefs");
    patch.emailPrefs = {};
    for (const list of LISTS) {
      if (chosen[list] === undefined) continue;
      if (typeof chosen[list] !== "boolean") return refused("Each email choice is on or off.", "emailPrefs");
      patch.emailPrefs[list] = chosen[list];
    }
  }

  return { ok: true, patch };
}
