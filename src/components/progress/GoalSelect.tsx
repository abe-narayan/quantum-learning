"use client";

import { useId } from "react";
import { weekStartOf } from "@/lib/learning/days";
import { changeGoal, goalForWeek } from "@/lib/learning/prefs";
import { count } from "@/lib/learning/streak";
import { savePrefs, type LearningSnapshot } from "@/lib/learning/useLearningSnapshot";

export function GoalSelect({ snapshot }: { snapshot: LearningSnapshot }) {
  const id = useId();
  const { prefs, today, studyDays } = snapshot;
  const waiting = goalForWeek(prefs, weekStartOf(today), Math.min(today, ...studyDays)) !== prefs.weeklyGoalDays;

  return (
    <div className="mt-7">
      <label htmlFor={id} className="block">
        Days a week you’d like to study
      </label>
      <select
        id={id}
        className="field mt-2 !w-24"
        value={prefs.weeklyGoalDays}
        onChange={(e) => savePrefs(changeGoal(prefs, Number(e.target.value), today))}
      >
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
      <p role="status" className="small mt-2">
        {waiting ? `${count(prefs.weeklyGoalDays, "day")} a week starts on Monday.` : ""}
      </p>
    </div>
  );
}
