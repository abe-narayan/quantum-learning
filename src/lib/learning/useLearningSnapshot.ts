"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  getAllLessonProgress,
  handleExternalStorageChange as applyLessonStorageEvent,
} from "@/lib/content/progress/localStorageStore";
import { subscribe as subscribeLessons } from "@/lib/content/progress/useLessonProgress";
import {
  getAllProblemProgress,
  handleExternalStorageChange as applyProblemStorageEvent,
} from "@/lib/problems/progress/localStorageStore";
import { subscribe as subscribeProblems } from "@/lib/problems/progress/useProblemProgress";
import type { LessonProgress } from "@/lib/content/progress/types";
import type { ProblemProgress } from "@/lib/problems/progress/types";
import { dayOf } from "./days";
import { requestPersistentStorage } from "./persistentStorage";
import { DEFAULT_PREFS, parsePrefs, PREFS_EVENT, PREFS_KEY, type LearningPrefs } from "./prefs";
import { FINISHED_KEY, parseFinished, type Finished } from "./meter";
import { parseStudyDays, STUDY_DAYS_KEY } from "./streak";

export type LearningSnapshot = {
  today: number;
  prefs: LearningPrefs;
  lessons: Map<string, LessonProgress>;
  problems: Map<string, ProblemProgress>;
  /** Day numbers on which the reader studied. */
  studyDays: Set<number>;
  /** How many lessons each course had when the reader last completed it. */
  finished: Finished;
  hasProgress: boolean;
};

const PERSIST_FLAG = "studyquantum:persist-requested";

/** The last choice `savePrefs` could not write, served by `readPrefs` for the
 *  rest of this page view so the control does not snap back. Cleared by the
 *  next write that succeeds. */
let unsavedPrefs: LearningPrefs | null = null;

function readPrefs(): LearningPrefs {
  if (unsavedPrefs) return unsavedPrefs;
  try {
    return parsePrefs(window.localStorage.getItem(PREFS_KEY));
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(choices: LearningPrefs) {
  const next = { ...choices, updatedAt: Date.now() };
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    unsavedPrefs = null;
  } catch {
    // Blocked storage: the choice applies to this page view only, held in
    // `unsavedPrefs` because the read path has nothing else to find it in.
    unsavedPrefs = next;
  }
  window.dispatchEvent(new Event(PREFS_EVENT));
}

function readItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function read(): LearningSnapshot {
  const lessons = getAllLessonProgress();
  const problems = getAllProblemProgress();
  const activity: number[] = [];
  for (const l of lessons.values()) if (l.completed && l.completedAt && Number.isFinite(l.completedAt)) activity.push(l.completedAt);
  for (const p of problems.values()) for (const a of p.attempts) if (Number.isFinite(a.timestamp)) activity.push(a.timestamp);
  return {
    today: dayOf(Date.now()),
    prefs: readPrefs(),
    lessons,
    problems,
    // Until the first day is recorded, progress made earlier stands in.
    studyDays: parseStudyDays(readItem(STUDY_DAYS_KEY)) ?? new Set(activity.map((t) => dayOf(t))),
    finished: parseFinished(readItem(FINISHED_KEY)),
    hasProgress: activity.length > 0,
  };
}

let cached: LearningSnapshot | null = null;
let stale = true;

function getSnapshot(): LearningSnapshot {
  if (stale || !cached) {
    cached = read();
    stale = false;
  }
  return cached;
}

function getServerSnapshot(): null {
  return null;
}

/** Re-reads on anything that can change the answer: a lesson or problem
 *  write in this tab, a write in another tab (`storage`), a preference
 *  change, the tab coming back into view, or local midnight passing (a timer
 *  set for just after it, so "today" rolls over in a tab left open overnight;
 *  the visibility check covers a timer the browser delayed while the tab was
 *  hidden). A new subscriber also invalidates, so writes made while nothing
 *  was listening are not missed. */
function subscribe(onChange: () => void): () => void {
  const invalidate = () => {
    stale = true;
    onChange();
  };
  stale = true;
  const unsubscribeLessons = subscribeLessons(invalidate);
  const unsubscribeProblems = subscribeProblems(invalidate);
  const onVisible = () => {
    if (document.visibilityState === "visible") invalidate();
  };
  // Another tab wrote. Each store keeps a per-slug cache, so the event has to
  // reach the stores before the re-read, or the re-read is stale.
  const onStorage = (event: StorageEvent) => {
    applyLessonStorageEvent(event);
    applyProblemStorageEvent(event);
    invalidate();
  };
  let midnightTimer: ReturnType<typeof setTimeout>;
  const scheduleMidnight = () => {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    midnightTimer = setTimeout(() => {
      invalidate();
      scheduleMidnight();
    }, midnight.getTime() - now.getTime() + 1000);
  };
  scheduleMidnight();
  window.addEventListener("storage", onStorage);
  window.addEventListener(PREFS_EVENT, invalidate);
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    // Nobody hears of changes from here on, so the next reader starts afresh.
    stale = true;
    clearTimeout(midnightTimer);
    unsubscribeLessons();
    unsubscribeProblems();
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(PREFS_EVENT, invalidate);
    document.removeEventListener("visibilitychange", onVisible);
  };
}

/**
 * Everything the progress features read, from both progress stores and the
 * preferences.
 *
 * `null` on the server and during hydration, so server HTML and the first
 * client render agree and a returning reader's panels appear after hydration
 * rather than mismatching.
 *
 * The first time a snapshot holds any progress, it asks the browser to keep
 * this origin's storage (`navigator.storage.persist()`), once per browser.
 */
export function useLearningSnapshot(): LearningSnapshot | null {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (!snapshot?.hasProgress) return;
    try {
      if (window.localStorage.getItem(PERSIST_FLAG)) return;
      window.localStorage.setItem(PERSIST_FLAG, "1");
    } catch {
      return;
    }
    void requestPersistentStorage();
  }, [snapshot?.hasProgress]);

  return snapshot;
}
