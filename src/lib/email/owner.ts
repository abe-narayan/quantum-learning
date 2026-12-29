// Server only. Totals for the owner of the site: how many accounts there are
// and whether they are used. No name, address or id is read for it.
import type { Digest } from "@/lib/accounts/summary";
import type { OwnerTotals } from "./templates";

const DAY = 86_400_000;

export function ownerTotals(
  accounts: readonly { created_at: string }[],
  summaries: readonly { data: Digest }[],
  withEmails: number,
  now: number,
): OwnerTotals {
  const since = (days: number) => accounts.filter((account) => Date.parse(account.created_at) > now - days * DAY).length;
  // By the day, so that the hour the job starts can neither miss an account nor count it twice.
  const yesterday = new Date(now - DAY).toISOString().slice(0, 10);
  const weekAgo = new Date(now - 7 * DAY).toISOString().slice(0, 10);
  const digests = summaries.map(({ data }) => data).filter((data) => data?.v === 1 && !data.prefs?.hideProgress);
  const daysStudied = digests.map((data) => data.studyDays.filter((day) => day > weekAgo).length);
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
  return {
    accounts: accounts.length,
    newThisWeek: since(7),
    newYesterday: accounts.filter((account) => account.created_at.startsWith(yesterday)).length,
    active: daysStudied.filter((days) => days >= 1).length,
    returning: daysStudied.filter((days) => days >= 2).length,
    lessons: sum(digests.map((data) => data.lessonsDone)),
    problems: sum(digests.map((data) => data.problemsSolved)),
    withEmails,
  };
}

/** On Mondays, and on the day after someone made an account. */
export const ownerEmailIsDue = (totals: OwnerTotals, now: number): boolean =>
  new Date(now).getUTCDay() === 1 || totals.newYesterday > 0;
