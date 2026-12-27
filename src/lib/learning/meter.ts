/**
 * The progress meter: lessons finished per course and per track, in words,
 * with a bar. Problems are counted on their own, and there is no figure for
 * the whole site. A course or track the reader once finished stays finished
 * when a lesson is added to it, which takes one stored fact: how many lessons
 * it had then.
 */
export const FINISHED_KEY = "studyquantum:finished-courses";

/** Course or track slug to the number of lessons it had when last completed. */
export type Finished = Record<string, number>;

export function parseFinished(raw: string | null): Finished {
  try {
    const parsed: unknown = JSON.parse(raw ?? "{}");
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter(([, n]) => Number.isInteger(n) && (n as number) > 0));
  } catch {
    return {};
  }
}

/** Writes down every group that is complete now. */
export function recordFinished(
  groups: readonly { slug: string; lessons: readonly { slug: string }[] }[],
  completed: ReadonlySet<string>,
  storage?: Storage
): void {
  try {
    const target = storage ?? window.localStorage;
    const finished = parseFinished(target.getItem(FINISHED_KEY));
    let changed = false;
    for (const { slug, lessons } of groups) {
      if (lessons.length <= (finished[slug] ?? 0) || !lessons.every((l) => completed.has(l.slug))) continue;
      finished[slug] = lessons.length;
      changed = true;
    }
    if (changed) target.setItem(FINISHED_KEY, JSON.stringify(finished));
  } catch {
    // Blocked storage: the meters are still right for this visit.
  }
}

export type MeterReading = { words: string; fraction: number };

const lessonsWord = (n: number) => (n === 1 ? "lesson" : "lessons");

/**
 * Up to halfway the words say what is done, past it what is left, which is
 * what helps at each end (Koo and Fishbach 2012).
 */
export function lessonMeter(done: number, total: number, finishedAt = 0): MeterReading {
  if (total === 0) return { words: "No lessons yet", fraction: 0 };
  if (done >= total) return { words: "Completed", fraction: 1 };
  if (finishedAt > 0 && done >= finishedAt) {
    const added = total - done;
    return { words: `Completed. ${added} new ${lessonsWord(added)}`, fraction: 1 };
  }
  const fraction = done / total;
  if (done === 0) return { words: `${total} ${lessonsWord(total)}`, fraction };
  if (done * 2 > total) return { words: `${total - done} ${lessonsWord(total - done)} left`, fraction };
  return { words: `${done} of ${total} lessons`, fraction };
}
