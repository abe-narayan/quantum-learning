import { dayFromString, dayString, weekStartOf } from "./days";

/**
 * The reader's choices about the progress features, stored beside the progress
 * itself so a backup file carries them.
 *
 * `weeklyGoalDays` is how many days a week the reader wants to study (1 to 7,
 * default 3). `goalHistory` keeps one entry for each week in which a goal was
 * chosen, so past weeks are never scored again and two devices can join their
 * choices without losing either.
 * `hideProgress` turns off every progress readout on the site except the
 * lesson's own "mark complete" control. Participants in Mogavi et al. (L@S
 * 2022) asked for exactly this switch.
 */
export type GoalChange = {
  /** The Monday of the week in which the goal was chosen, "2026-12-07". */
  week: string;
  days: number;
  /** When, so that of two choices made in one week the later stands. */
  at: number;
};

export type LearningPrefs = {
  weeklyGoalDays: number;
  hideProgress: boolean;
  /** Oldest week first. Absent until the reader chooses a goal. */
  goalHistory?: GoalChange[];
  /** The reader has chosen a goal, or passed on the question. */
  goalAsked?: true;
  /** When the choices were last saved, so that the newer of two devices wins. */
  updatedAt?: number;
};

export const PREFS_KEY = "studyquantum:prefs";
/** Fired in this tab when the preferences are written. */
export const PREFS_EVENT = "studyquantum:prefs-changed";
export const DEFAULT_PREFS: LearningPrefs = { weeklyGoalDays: 3, hideProgress: false };

const isGoal = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 7;

/** One entry a week, the latest choice, oldest week first. */
export function joinGoals(history: readonly GoalChange[]): GoalChange[] {
  const byWeek = new Map<string, GoalChange>();
  for (const change of history) {
    const seen = byWeek.get(change.week);
    if (!seen || change.at > seen.at || (change.at === seen.at && change.days > seen.days)) byWeek.set(change.week, change);
  }
  return [...byWeek.values()].sort((a, b) => a.week.localeCompare(b.week));
}

/**
 * Each field is taken only if it has exactly the right type, otherwise it
 * falls back to its default on its own. `weeklyGoalDays` must be an integer
 * number from 1 to 7: anything else (`"5"`, `true`, `[3]`, `0`, `14`) gives 3.
 * Out-of-range values are not clamped, because a hand-edited 14 is more likely
 * garbage than a request for 7.
 */
export function parsePrefs(raw: string | null): LearningPrefs {
  if (!raw) return DEFAULT_PREFS;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const prefs: LearningPrefs = {
      weeklyGoalDays: isGoal(parsed.weeklyGoalDays) ? parsed.weeklyGoalDays : DEFAULT_PREFS.weeklyGoalDays,
      hideProgress: typeof parsed.hideProgress === "boolean" ? parsed.hideProgress : DEFAULT_PREFS.hideProgress,
    };
    const history = joinGoals(
      (Array.isArray(parsed.goalHistory) ? (parsed.goalHistory as Partial<GoalChange>[]) : []).flatMap((c) =>
        isGoal(c?.days) && typeof c.week === "string" && dayFromString(c.week) !== null
          ? [{ week: c.week, days: c.days, at: Number.isFinite(c.at) ? c.at! : 0 }]
          : []
      )
    );
    if (history.length > 0) {
      prefs.goalHistory = history;
      prefs.weeklyGoalDays = history[history.length - 1].days;
    }
    if (parsed.goalAsked === true) prefs.goalAsked = true;
    if (typeof parsed.updatedAt === "number" && Number.isFinite(parsed.updatedAt)) prefs.updatedAt = parsed.updatedAt;
    return prefs;
  } catch {
    return DEFAULT_PREFS;
  }
}

/**
 * The goal the week starting on day `monday` is held to. A goal chosen after an
 * earlier week of study counts from the Monday after it was chosen, and
 * otherwise at once. `firstDay` is the reader's first day of study, or today.
 */
export function goalForWeek(prefs: LearningPrefs, monday: number, firstDay: number): number {
  if (!prefs.goalHistory) return prefs.weeklyGoalDays;
  let goal = DEFAULT_PREFS.weeklyGoalDays;
  for (const { week, days } of prefs.goalHistory) {
    const chosen = dayFromString(week)!;
    if (monday >= (firstDay < chosen ? chosen + 7 : chosen)) goal = days;
  }
  return goal;
}

/** The end of a lesson asks about a weekly goal until it is answered, or has
 *  been left alone at two finished lessons. /progress always has it. */
export function asksAboutGoal(prefs: LearningPrefs, lessonsDone: number): boolean {
  return !prefs.goalAsked && !prefs.hideProgress && lessonsDone > 0 && lessonsDone < 3;
}

export function changeGoal(prefs: LearningPrefs, days: number, today: number, now = Date.now()): LearningPrefs {
  const week = dayString(weekStartOf(today));
  const history = prefs.goalHistory ?? [];
  // Later than what it replaces, even if that came from a device whose clock is ahead.
  const at = Math.max(now, (history.find((c) => c.week === week)?.at ?? 0) + 1);
  return {
    ...prefs,
    weeklyGoalDays: days,
    goalAsked: true,
    goalHistory: [...history.filter((c) => c.week < week), { week, days, at }],
  };
}
