"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { parseSaved, SAVED_PREFIX, subscribeSaved, writeSaved } from "@/lib/learning/saved";
import { cn } from "@/lib/utils";

/** The stored record of one lesson, `undefined` until the browser is reading. */
export function useSavedRecord(slug: string): string | null | undefined {
  return useSyncExternalStore(
    subscribeSaved,
    () => {
      try {
        return window.localStorage.getItem(SAVED_PREFIX + slug);
      } catch {
        return null;
      }
    },
    () => undefined,
  );
}

/** Keeps a lesson on /saved. Sits in the lesson head and again at its end. */
export function SaveLesson({ slug, className }: { slug: string; className?: string }) {
  const { saved } = parseSaved(useSavedRecord(slug));
  const [status, setStatus] = useState("");

  function toggle() {
    let kept = false;
    try {
      kept = writeSaved(window.localStorage, slug, { saved: !saved }, Date.now());
    } catch {
      // Storage is blocked outright.
    }
    setStatus(kept ? (saved ? "Removed." : "Saved.") : "This browser would not save it.");
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 print:hidden", className)}>
      {/* As tall as the done button beside it at the foot of a lesson. */}
      <button type="button" className="btn-text min-h-[max(2.75rem,2.7em)]" onClick={toggle}>
        {saved ? "Remove from saved" : "Save for later"}
      </button>
      <p role="status" className="text-t1 text-ink-2">
        {status}
      </p>
      {saved ? (
        <Link href="/saved" prefetch={false} className="inline-flex min-h-11 items-center text-t1 underline underline-offset-4">
          All saved lessons
        </Link>
      ) : null}
    </div>
  );
}
