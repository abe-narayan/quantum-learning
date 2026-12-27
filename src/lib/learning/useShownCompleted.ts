"use client";

import { useSyncExternalStore } from "react";
import { useCompletedLessonSlugs } from "@/lib/content/progress";
import { parsePrefs, PREFS_EVENT, PREFS_KEY } from "./prefs";

const NONE: ReadonlySet<string> = new Set();

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(PREFS_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PREFS_EVENT, onChange);
  };
}

function hidden() {
  try {
    return parsePrefs(window.localStorage.getItem(PREFS_KEY)).hideProgress;
  } catch {
    return false;
  }
}

/**
 * The finished lessons a list may show as ticks and counts: none for a reader
 * who has hidden progress. "Continue" and the current row still follow what
 * was read, so those use `useCompletedLessonSlugs`.
 */
export function useShownCompleted(): ReadonlySet<string> {
  const completed = useCompletedLessonSlugs();
  return useSyncExternalStore(subscribe, hidden, () => false) ? NONE : completed;
}
