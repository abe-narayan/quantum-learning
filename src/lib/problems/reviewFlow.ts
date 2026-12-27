import type { MathRuns } from "@/components/problems/mathRuns";
import { dayOf } from "@/lib/learning/days";
import { buildReviewQueue, reviewStateOf } from "@/lib/learning/review";
import { scheduledReviewItems } from "@/lib/learning/desk";
import type { ProblemAttempt } from "./progress/types";

/** What the reader is told about a scheduled problem, and what /review hands
 *  on to the problem page so it can name the next one. */
export type ReviewTitle = { title: string; lesson: string; display?: MathRuns };

export const REVIEW_TITLES_KEY = "studyquantum:review-titles";

// A day number is whole local-calendar days since 1970-01-01, so read as a UTC
// midnight it names that calendar day exactly; adding milliseconds to the
// clock would land on the wrong weekday across a daylight saving change.
const WEEKDAY = new Intl.DateTimeFormat("en", { weekday: "long", timeZone: "UTC" });

/** "tomorrow", "Thursday" or "in 16 days". */
export function dueLabel(dueDay: number, today: number): string {
  const gap = dueDay - today;
  if (gap === 1) return "tomorrow";
  if (gap < 7) return WEEKDAY.format(new Date(dueDay * 86_400_000));
  return `in ${gap} days`;
}

export function returnSentence(dueDay: number, today: number): string {
  const gap = dueDay - today;
  const on = gap > 1 && gap < 7 ? "on " : "";
  return `This one comes back ${on}${dueLabel(dueDay, today)}.`;
}

export type ReviewFollowUp = {
  /** The day the problem just answered is due again. */
  dueDay: number;
  /** Other problems due today. */
  dueLeft: number;
  /** The one to do next, when its title is known. */
  next: { slug: string; title: string; display?: MathRuns } | undefined;
};

/**
 * What to offer a reader who has just answered a Review item: `null` unless
 * `slug` was due this morning (judged on the attempts from before today, so it
 * holds however the reader reached the page) and has been answered today.
 *
 * `titles` comes from /review and may be empty, for a reader who never passed
 * through it; the count still works, only the name of the next one is missing.
 */
export function reviewFollowUp({
  slug,
  progress,
  today,
  titles,
  tzOffsetMinutes,
}: {
  slug: string;
  progress: ReadonlyMap<string, { attempts: readonly ProblemAttempt[] }>;
  today: number;
  titles: ReadonlyMap<string, ReviewTitle>;
  tzOffsetMinutes?: number;
}): ReviewFollowUp | null {
  const attempts = progress.get(slug)?.attempts ?? [];
  const before = attempts.filter((a) => dayOf(a.timestamp, tzOffsetMinutes) < today);
  const morning = reviewStateOf(before, tzOffsetMinutes);
  const now = reviewStateOf(attempts, tzOffsetMinutes);
  if (!morning || morning.dueDay > today || !now || now.lastDay !== today) return null;

  const known = new Set(titles.size > 0 ? titles.keys() : progress.keys());
  known.delete(slug);
  const lessonOf = (s: string) => titles.get(s)?.lesson;
  const { due, dueTotal } = buildReviewQueue(scheduledReviewItems(progress, known), today, lessonOf);
  // The same mixing /review does: a different lesson next, where there is one.
  const pick = due.find((item) => lessonOf(item.slug) !== lessonOf(slug)) ?? due[0];
  const named = pick ? titles.get(pick.slug) : undefined;
  const next = pick && named ? { slug: pick.slug, title: named.title, display: named.display } : undefined;

  return { dueDay: now.dueDay, dueLeft: dueTotal, next };
}

/** The `[slug, title, lesson, display?]` rows /review stores, for the scheduled problems. */
export function reviewTitleRows(
  problems: readonly ({ slug: string } & ReviewTitle)[],
  scheduled: ReadonlySet<string>
): ([string, string, string] | [string, string, string, MathRuns])[] {
  return problems
    .filter((p) => scheduled.has(p.slug))
    .map((p) => (p.display ? [p.slug, p.title, p.lesson, p.display] : [p.slug, p.title, p.lesson]));
}

/** Reads those rows back. */
export function parseReviewTitles(raw: string | null): Map<string, ReviewTitle> {
  const titles = new Map<string, ReviewTitle>();
  if (!raw) return titles;
  try {
    const rows: unknown = JSON.parse(raw);
    if (!Array.isArray(rows)) return titles;
    for (const row of rows) {
      if (!Array.isArray(row)) continue;
      const [slug, title, lesson, display] = row;
      if (typeof slug === "string" && typeof title === "string" && typeof lesson === "string") {
        titles.set(slug, { title, lesson, display: Array.isArray(display) ? (display as MathRuns) : undefined });
      }
    }
  } catch {
    // Unreadable: the follow-up counts what is due without naming it.
  }
  return titles;
}
