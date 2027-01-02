"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useInApp } from "@/lib/inApp";
import { reminderStart, reviewReminderIcs } from "@/lib/learning/ics";
import { downloadFile } from "@/lib/learning/download";
import { asksAboutGoal, changeGoal } from "@/lib/learning/prefs";
import { count } from "@/lib/learning/streak";
import { savePrefs, useLearningSnapshot, type LearningSnapshot } from "@/lib/learning/useLearningSnapshot";

/**
 * A short review in the reader's own calendar, offered once the lesson is marked
 * done, and after the second finished lesson one question about a weekly goal.
 * Nothing renders for a reader who has hidden progress readouts.
 *
 * `reviewUrl` is the absolute /review link the calendar entry carries. The
 * server builds it, so this component does not pull the structured-data module
 * into the client bundle.
 */
export function LessonNextSteps({ slug, title, reviewUrl }: { slug: string; title: string; reviewUrl: string }) {
  const snapshot = useLearningSnapshot();
  const [saved, setSaved] = useState(false);
  // An app's own browser often ignores a download, so no calendar file is offered there.
  const inApp = useInApp();
  // Wait for the snapshot: rendering before it loads would flash the link for
  // a reader who has hidden progress.
  if (!snapshot || snapshot.prefs.hideProgress) return null;
  const done = snapshot.lessons.get(slug)?.completed;

  function addReminder() {
    const now = new Date();
    const ics = reviewReminderIcs({
      start: reminderStart(now),
      minutes: 15,
      lessonTitle: title,
      reviewUrl,
      now,
    });
    downloadFile("studyquantum-review.ics", ics, "text/calendar");
    setSaved(true);
  }

  return (
    <>
      {done && !inApp ? (
        <div>
          <button type="button" onClick={addReminder} className="btn-text min-h-11">
            Add a review reminder to your calendar
          </button>
          <p role="status" className="text-t1 text-ink-2">
            {saved ? "Downloaded. Open the file to add a 15-minute review two days from now." : ""}
          </p>
        </div>
      ) : null}
      {/* Under a finished lesson only: the next one opens without a question at its end. */}
      <GoalQuestion snapshot={snapshot} done={done === true} />
    </>
  );
}

const CHOICES = [2, 3, 5];

/** Asked once. It stays on screen to say what was saved. */
function GoalQuestion({ snapshot, done }: { snapshot: LearningSnapshot; done: boolean }) {
  const id = useId();
  const [answered, setAnswered] = useState<number | "skipped" | null>(null);
  const reply = useRef<HTMLParagraphElement>(null);
  // The pressed button goes away, and focus would go with it to the top of the page.
  useEffect(() => {
    if (answered !== null) reply.current?.focus();
  }, [answered]);
  const { prefs, today, lessons } = snapshot;
  const finished = [...lessons.values()].filter((l) => l.completed).length;
  if (answered === null && !(done && asksAboutGoal(prefs, finished))) return null;

  return (
    <div className="basis-full">
      <div className="max-w-measure border-t border-rule pt-4">
        {answered === null ? (
          <>
            <p id={id}>How many days a week would you like to study?</p>
            <div role="group" aria-labelledby={id} className="mt-3 flex flex-wrap items-center gap-3">
              {CHOICES.map((days) => (
                <button
                  key={days}
                  type="button"
                  className="min-h-11 rounded-[3px] border border-ink bg-panel px-5 font-semibold"
                  onClick={() => {
                    setAnswered(days);
                    savePrefs(changeGoal(prefs, days, today));
                  }}
                >
                  {count(days, "day")}
                </button>
              ))}
              <button
                type="button"
                className="btn-text min-[701px]:ml-2"
                onClick={() => {
                  setAnswered("skipped");
                  savePrefs({ ...prefs, goalAsked: true });
                }}
              >
                Not now
              </button>
            </div>
          </>
        ) : null}
        <p ref={reply} tabIndex={-1} role="status" className="small mt-2">
          {answered === null ? (
            ""
          ) : (
            <>
              {answered === "skipped" ? "That’s fine." : `Saved, ${count(answered, "day")} a week.`} You can change it
              any time on{" "}
              <Link href="/progress" className="text-ink underline">
                Your progress
              </Link>
              .
            </>
          )}
        </p>
      </div>
    </div>
  );
}
