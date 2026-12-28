import { count } from "@/lib/learning/streak";

/*
 * When the account popup may be shown. Reasons and sources: docs/ACCOUNTS_SETUP.md,
 * "The popup". It is kept under the same key as every other invitation:
 * nothing yet, "asked <times> <when> <work finished by then>", or "no".
 */

/** What this browser holds of the reader's. */
export type Work = { lessons: number; problems: number };

const AGAIN_AFTER = 14 * 86_400_000;
const AGAIN_AFTER_WORK = 3;
const ASKED = /^asked (\d) (\d+) (\d+)$/;

const total = ({ lessons, problems }: Work) => lessons + problems;

/** After a second lesson or a third problem, and at most once more, much later.
 *  The end of a first lesson already asks about a weekly goal. */
export function mayAsk(stored: string | null, work: Work, now: number): boolean {
  if (stored === null) return work.lessons >= 2 || work.problems >= 3;
  const [, times, when, before] = ASKED.exec(stored) ?? [];
  return times === "1" && now - Number(when) >= AGAIN_AFTER && total(work) - Number(before) >= AGAIN_AFTER_WORK;
}

/** What to keep once it has been on the screen, answered or not. */
export function asked(stored: string | null, work: Work, now: number): string {
  return `asked ${stored === null ? 1 : 2} ${now} ${total(work)}`;
}

/** "Not now" the first time leaves it at that. The second time it means no.
 *  `record` is what `asked` gave for this showing. */
export function afterNotNow(record: string): string {
  return ASKED.exec(record)?.[1] === "1" ? record : "no";
}

export const POPUP_TITLE = "Take your progress with you?";

export function popupWords(work: Work, emails: boolean): string {
  const done = [
    work.lessons > 0 && count(work.lessons, "finished lesson"),
    work.problems > 0 && count(work.problems, "solved problem"),
  ].filter(Boolean);
  return `Your ${done.join(" and ")} are saved in this browser only. An account keeps them on your other devices too${
    emails ? ", and can email you a weekly summary if you like" : ""
  }.`;
}

export const POPUP_FREE = "It’s 100% free, always, and optional.";
