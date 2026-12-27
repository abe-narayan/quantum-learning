"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { nextFromList, parseListContext, readStoredListContext, saveListContext } from "./listContext";

/** Nothing else writes the list while a problem page is open. */
function subscribeToNothing() {
  return () => {};
}

/**
 * Where "Next problem" and "Previous" go for a reader who opened `slug` from the /problems
 * list, or `null` (server render, hydration, and every other reader) to keep
 * the page's own next problem.
 */
export function useListNext(slug: string) {
  const raw = useSyncExternalStore(subscribeToNothing, readStoredListContext, () => null);
  const context = useMemo(() => parseListContext(raw), [raw]);
  const result = useMemo(() => nextFromList(context, slug), [context, slug]);

  // The problems either side count as reached from the list too, so the chain
  // goes on.
  useEffect(() => {
    if (!context) return;
    const reached = [result?.previous?.slug, result?.next?.slug].filter(
      (other) => other !== undefined && !context.trail.includes(other)
    ) as string[];
    if (reached.length > 0) saveListContext({ ...context, trail: [...context.trail, ...reached] });
  }, [context, result]);

  return result;
}
