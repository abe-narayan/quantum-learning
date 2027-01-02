"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ACCOUNT_KEY, CHECK_KEY, HELD_KEY, hasSession, SYNC_EVENT, useAccountsOn } from "@/components/account/enabled";
import { useLessonProgress } from "@/lib/content/progress";
import { countVisit } from "@/lib/visitCounts";

function subscribe(listener: () => void) {
  window.addEventListener(SYNC_EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(SYNC_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

function accountState(): "question" | "stuck" | "synced" | "not yet" {
  try {
    const held = window.localStorage.getItem(CHECK_KEY) ? "question" : window.localStorage.getItem(HELD_KEY);
    if (held === "question" || held === "stuck") return held;
    // "waiting" (out of reach for now) has nothing for the reader to do.
    return !held && window.localStorage.getItem(ACCOUNT_KEY) ? "synced" : "not yet";
  } catch {
    return "not yet";
  }
}

/** What a signed-in reader's account is doing with this browser's work. */
export function useAccountState() {
  return useSyncExternalStore(subscribe, accountState, () => "not yet" as const);
}

const HELD = {
  question: "Answer a question on the account page to sync.",
  stuck: "The account page says why it isn’t syncing.",
};

export function LessonCompleteToggle({ slug }: { slug: string }) {
  const { progress, setCompleted } = useLessonProgress(slug);
  const signedIn = useAccountsOn() && hasSession();
  const account = useAccountState();
  const held = signedIn && (account === "question" || account === "stuck") ? HELD[account] : null;

  const completedDate = progress.completedAt
    ? new Date(progress.completedAt).toLocaleDateString(undefined, {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  const saved = held || account !== "synced" ? "Saved in this browser." : "Saved to your account too.";
  // Signed out, where it is saved is said once there is something saved.
  const status = progress.completed
    ? `${completedDate ? `Marked done on ${completedDate}.` : "Marked done."}${signedIn ? "" : " Saved in this browser only."}`
    : signedIn
      ? saved
      : "";

  return (
    // Its own row, so the status stays centred on the button whatever sits beside them.
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 max-[700px]:w-full">
      {/* No aria-pressed: the name already changes with the state. */}
      <button
        type="button"
        className="btn min-w-43 data-done:bg-transparent data-done:text-ink data-done:ring-2 data-done:ring-ink data-done:ring-inset max-[700px]:w-full"
        onClick={() => {
          if (!progress.completed) countVisit("Finished a lesson");
          setCompleted(!progress.completed);
        }}
        data-done={progress.completed || undefined}
      >
        {progress.completed ? (
          <>
            {/* Hidden so the button's name is "Done", not "check mark Done". */}
            <span aria-hidden="true" data-decorative="">
              {"✓ "}
            </span>
            Done
          </>
        ) : (
          "Mark as done"
        )}
      </button>
      <p role="status" className="text-t1 text-ink-2 max-[700px]:w-full">
        {status}
        {held ? (
          <>
            {" "}
            <Link href="/account" prefetch={false} className="underline underline-offset-4">
              {held}
            </Link>
          </>
        ) : null}
      </p>
    </div>
  );
}
