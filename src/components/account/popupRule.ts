import { count } from "@/lib/learning/streak";

/*
 * When the account popup may be shown. Reasons and sources: docs/ACCOUNTS_SETUP.md,
 * "The popup". It is kept under the same key as every other invitation:
 * nothing yet, "asked <times> <when> <work finished by then>", or "no".
 * Zero times is the offer the page itself makes.
 */

/** What this browser holds of the reader's. */
export type Work = { lessons: number; problems: number };

const AGAIN_AFTER = 14 * 86_400_000;
const AGAIN_AFTER_WORK = 3;
const ASKED = /^asked (\d) (\d+) (\d+)$/;

const total = ({ lessons, problems }: Work) => lessons + problems;

/** What to keep once the page itself has made the offer, under the first finished work. */
export function offered(work: Work, now: number): string {
  return `asked 0 ${now} ${total(work)}`;
}

/** Two finished things after the offer in the page, and at most once more, much
 *  later. Where the page never made the offer, at the third finished thing.
 *  Never on the page view, begun at `arrived`, in which the page made its own. */
export function mayAsk(stored: string | null, work: Work, now: number, arrived: number): boolean {
  const [, times, when, before] = ASKED.exec(stored ?? "asked 0 0 1") ?? [];
  if (Number(when) >= arrived) return false;
  const since = total(work) - Number(before);
  return times === "0" ? since >= 2 : times === "1" && now - Number(when) >= AGAIN_AFTER && since >= AGAIN_AFTER_WORK;
}

/** What to keep once it has been on the screen, answered or not. */
export function asked(stored: string | null, work: Work, now: number): string {
  return `asked ${Number(ASKED.exec(stored ?? "")?.[1] ?? 0) + 1} ${now} ${total(work)}`;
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

export const POPUP_FREE = "It’s free and optional.";
