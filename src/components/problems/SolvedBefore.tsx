"use client";

import { useState } from "react";
import { hasSession, useAccountsOn } from "@/components/account/enabled";
import { useAccountState } from "@/components/lessons/LessonCompleteToggle";
import { useProblemProgress } from "@/lib/problems/progress";

/** Says so only for a solve that predates this visit: after solving it now,
 *  "before" would be wrong. */
export function SolvedBefore({ slug }: { slug: string }) {
  const { progress } = useProblemProgress(slug);
  const [openedAt] = useState(Date.now);
  const before = progress.attempts.some((a) => a.status === "correct" && a.timestamp < openedAt);
  const signedIn = useAccountsOn() && hasSession();
  const synced = useAccountState() === "synced";
  // It sits in the gap under the meta lines, out of the flow: progress arrives
  // after the first paint, and nothing may move then.
  return before ? (
    <p className="absolute top-full left-0">Solved before.{signedIn && synced ? " Saved to your account." : null}</p>
  ) : null;
}
