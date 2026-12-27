import type { ProblemAttempt } from "@/lib/problems/progress/types";
import { dayOf } from "./days";

/**
 * The review queue: problems you have answered come back at growing gaps.
 *
 * Leitner boxes (Settles and Meeder, ACL 2016, describe the same scheme), with
 * nothing stored beyond what the problem store already keeps. The schedule is
 * re-derived from each problem's attempt history every time it is read, so it
 * started working for every returning reader the day it shipped, there is no
 * second record to fall out of step with the first, and resetting a problem
 * resets its schedule.
 *
 * The rules, applied day by day in order:
 *
 *  - A day's outcome is its FIRST attempt. A review is a test of what you
 *    remembered when you sat down, not of where you ended after three tries.
 *  - Before the problem is first solved, a correct answer on a day puts it in
 *    box 1, even if it followed misses that day (the first-attempt rule below
 *    applies once there is something to lose). A day with attempts but no
 *    correct answer leaves it unsolved and due the next day: a problem you
 *    could not do is exactly the one worth meeting again.
 *  - Once solved, a correct first attempt on or after the due day moves it up
 *    a box. A correct first attempt before the due day does not promote: you
 *    just practised, and the due day stays where it was.
 *  - A wrong first attempt on any day, including before the due day, drops it
 *    back to box 1: a miss means it had been forgotten. If you then get it
 *    right the same day, the box-1 gap starts from that day; if not, it is due
 *    again tomorrow.
 *  - A partly correct first attempt is not that miss. Only free-text answers
 *    get this verdict, from a keyword check, so the box is kept. It does not
 *    promote either: with a correct answer the same day a due problem waits
 *    another gap of the same box, and without one it is due tomorrow.
 *  - A verdict the reader overruled ("I had this right") is stored as correct,
 *    and the whole day counts as right: the earlier tries that day were
 *    rewordings put to the same keyword check.
 *
 * Gaps are 1, 3, 7, 16 and 35 days. The first is short because the evidence
 * says too short a gap costs less than too long (Cepeda et al. 2008), and a
 * problem here takes minutes rather than the seconds of a flashcard. After
 * box 5 a problem stays on a 35-day cycle rather than retiring, because the
 * site has no way to know you have stopped needing it.
 */
export const REVIEW_GAPS_DAYS = [1, 3, 7, 16, 35] as const;

/** At most this many reviews are offered per day. A growing pile is the
 *  commonest reason people abandon spaced repetition. */
export const DAILY_REVIEW_CAP = 10;

export type ReviewState = {
  /** 0 = attempted but never solved; 1..5 = Leitner box. */
  box: number;
  /** Day number (see days.ts) on which this problem is next due. */
  dueDay: number;
  /** Day number of the most recent attempt. */
  lastDay: number;
};

function gapFor(box: number): number {
  return REVIEW_GAPS_DAYS[Math.min(Math.max(box, 1), REVIEW_GAPS_DAYS.length) - 1];
}

/** `null` for a problem with no attempts: it has never entered the queue. */
export function reviewStateOf(
  attempts: readonly ProblemAttempt[],
  tzOffsetMinutes?: number
): ReviewState | null {
  // Stored data is untrusted: a NaN timestamp would make a NaN day number and
  // poison every later comparison, so such an attempt is not an attempt.
  const usable = attempts.filter((a) => Number.isFinite(a.timestamp));
  if (usable.length === 0) return null;

  const byDay = new Map<number, ProblemAttempt[]>();
  for (const attempt of [...usable].sort((a, b) => a.timestamp - b.timestamp)) {
    const day = dayOf(attempt.timestamp, tzOffsetMinutes);
    const list = byDay.get(day);
    if (list) list.push(attempt);
    else byDay.set(day, [attempt]);
  }

  let box = 0;
  let dueDay = 0;
  let lastDay = 0;
  for (const [day, dayAttempts] of [...byDay.entries()].sort((a, b) => a[0] - b[0])) {
    lastDay = day;
    const firstCorrect = dayAttempts[0].status === "correct" || dayAttempts.some((a) => a.selfMarked === true);
    const anyCorrect = dayAttempts.some((a) => a.status === "correct");

    if (box === 0) {
      if (anyCorrect) {
        box = 1;
        dueDay = day + gapFor(1);
      } else {
        dueDay = day + 1;
      }
      continue;
    }

    if (firstCorrect) {
      if (day >= dueDay) {
        box = Math.min(box + 1, REVIEW_GAPS_DAYS.length);
        dueDay = day + gapFor(box);
      }
      continue;
    }

    if (dayAttempts[0].status === "partial") {
      if (!anyCorrect) dueDay = day + 1;
      else if (day >= dueDay) dueDay = day + gapFor(box);
      continue;
    }

    box = 1;
    dueDay = anyCorrect ? day + gapFor(1) : day + 1;
  }

  return { box, dueDay, lastDay };
}

export type ReviewItem = { slug: string; state: ReviewState };

/**
 * What the review page shows today: every problem due on or before `today`,
 * most overdue first (ties broken by the lower box, i.e. the shakier one),
 * then interleaved so two problems from the same lesson are not adjacent
 * where that can be avoided. Mixing lessons is deliberate: learners judge
 * blocked practice as better, and it tests worse (Rohrer and Taylor 2007).
 *
 * `due` is capped at `DAILY_REVIEW_CAP`; `dueTotal` is the uncapped count so
 * the page can say how many are waiting without showing them all.
 */
export function buildReviewQueue(
  items: readonly ReviewItem[],
  today: number,
  lessonOf: (slug: string) => string | undefined
): { due: ReviewItem[]; dueTotal: number; upcoming: ReviewItem[] } {
  const due = items
    .filter((item) => item.state.dueDay <= today)
    .sort((a, b) => a.state.dueDay - b.state.dueDay || a.state.box - b.state.box || a.slug.localeCompare(b.slug));

  const interleaved: ReviewItem[] = [];
  const pool = [...due];
  while (pool.length > 0) {
    const previous = interleaved.at(-1);
    const index = previous ? pool.findIndex((item) => lessonOf(item.slug) !== lessonOf(previous.slug)) : 0;
    interleaved.push(pool.splice(index === -1 ? 0 : index, 1)[0]);
  }

  const upcoming = items
    .filter((item) => item.state.dueDay > today)
    .sort((a, b) => a.state.dueDay - b.state.dueDay || a.slug.localeCompare(b.slug));

  return { due: interleaved.slice(0, DAILY_REVIEW_CAP), dueTotal: due.length, upcoming };
}
