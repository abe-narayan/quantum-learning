"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { NOTE_MAX, parseSaved, writeSaved } from "@/lib/learning/saved";
import { useSavedRecord } from "./SaveLesson";

/** The line that opens a disclosure at the foot of a lesson, with the contents
 *  list's chevron: `flex` takes the browser's own marker away. */
export function FootSummary({ children }: { children: ReactNode }) {
  return (
    <summary className="flex min-h-12 cursor-pointer items-center py-2 font-semibold">
      {children}
      <span
        aria-hidden="true"
        data-decorative=""
        className="ml-3 inline-block size-2 -translate-y-0.5 rotate-45 border-r-2 border-b-2 border-ink group-open:translate-y-0.5 group-open:rotate-225"
      />
    </summary>
  );
}

/** One private note per lesson, written at its end and listed on /saved. */
export function LessonNote({ slug }: { slug: string }) {
  const stored = parseSaved(useSavedRecord(slug)).note;
  // Held while typing, so a browser that refuses to save does not wipe the box.
  const [draft, setDraft] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const box = useRef<HTMLDetailsElement>(null);

  // "Edit note" on /saved leads here, to a box that is closed until opened.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (window.location.hash !== "#lesson-note" || !box.current) return;
      box.current.open = true;
      box.current.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function change(note: string) {
    setDraft(note);
    let kept = false;
    try {
      kept = writeSaved(window.localStorage, slug, { note }, Date.now());
    } catch {
      // Storage is blocked outright.
    }
    setStatus(kept ? "Saved in this browser." : "This browser would not keep the note. Copy it before you leave.");
  }

  return (
    <details ref={box} className="group max-w-measure scroll-mt-22 border-t border-rule print:hidden">
      <FootSummary>{stored ? "Your note" : "Add a note"}</FootSummary>
      <div className="pb-4">
        <label htmlFor="lesson-note" className="text-t1 text-ink-2">
          Only you see this note.
        </label>
        <textarea
          id="lesson-note"
          className="field mt-1.5 block"
          rows={5}
          maxLength={NOTE_MAX}
          value={draft ?? stored}
          onChange={(event) => change(event.target.value)}
        />
        <p role="status" className="mt-1.5 text-t1 text-ink-2">
          {status}
        </p>
        {stored.trim() ? (
          <Link href="/saved" prefetch={false} className="inline-flex min-h-11 items-center text-t1 underline underline-offset-4">
            All saved lessons
          </Link>
        ) : null}
      </div>
    </details>
  );
}
