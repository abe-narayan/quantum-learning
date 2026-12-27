"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { keptLessons, subscribeSaved, writeSaved, type KeptLesson } from "@/lib/learning/saved";

export type LessonNames = Record<string, { title: string; course: string }>;

/** A string, so that the snapshot is equal while nothing has changed. */
function readKept(): string {
  try {
    return JSON.stringify(keptLessons(window.localStorage));
  } catch {
    return "[]";
  }
}

const store = (slug: string, change: Parameters<typeof writeSaved>[2]) =>
  writeSaved(window.localStorage, slug, change, Date.now());

export function SavedList({ names }: { names: LessonNames }) {
  const raw = useSyncExternalStore(subscribeSaved, readKept, () => undefined);
  /** What Undo puts back: the saved mark, or the text of a deleted note. */
  const [removed, setRemoved] = useState<{ slug: string; note?: string } | null>(null);
  const [restored, setRestored] = useState<string | null>(null);
  const undo = useRef<HTMLButtonElement>(null);
  // The pressed button leaves the page, so focus moves to what takes its place.
  useEffect(() => {
    if (removed) undo.current?.focus();
  }, [removed]);
  useEffect(() => {
    if (restored) document.getElementById(`kept-${restored}`)?.focus();
  }, [restored]);
  if (raw === undefined) return null;
  const kept = JSON.parse(raw) as KeptLesson[];
  // A stored lesson can have been renamed or removed since.
  const titleOf = (slug: string) => names[slug]?.title ?? "A lesson that has moved";
  const stillListed = kept.some((lesson) => lesson.slug === removed?.slug && lesson.note.trim());

  function unsave(slug: string) {
    store(slug, { saved: false });
    setRemoved({ slug });
    setRestored(null);
  }

  /** Only for a lesson that has moved, which has no page to edit the note on. */
  function deleteNote(slug: string, note: string) {
    store(slug, { note: "" });
    setRemoved({ slug, note });
    setRestored(null);
  }

  function undoRemoval({ slug, note }: { slug: string; note?: string }) {
    store(slug, note === undefined ? { saved: true } : { note });
    setRemoved(null);
    setRestored(slug);
  }

  return (
    <>
      <div role="status" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-t2">
        {removed ? (
          <>
            <p>
              {removed.note !== undefined
                ? "Note deleted."
                : stillListed
                  ? "Removed from saved. The lesson stays listed because it has a note."
                  : `Removed “${titleOf(removed.slug)}” from your saved lessons.`}
            </p>
            <button ref={undo} type="button" className="btn-text" onClick={() => undoRemoval(removed)}>
              Undo
            </button>
          </>
        ) : null}
      </div>
      {kept.length === 0 ? (
        <>
          <h2>Nothing saved yet</h2>
          <p className="cap mt-3.5">Press “Save for later” on a lesson, or write a note at its end.</p>
          <Link href="/lessons" prefetch={false} className="btn mt-7">
            All lessons
          </Link>
        </>
      ) : (
        <ul className="rows">
          {kept.map(({ slug, saved, note }) => (
            <li key={slug} className="py-4">
              <h2 className="name">
                {names[slug] ? (
                  <Link
                    id={`kept-${slug}`}
                    href={`/lessons/${slug}`}
                    prefetch={false}
                    className="no-underline hover:underline pointer-coarse:-my-2.5 pointer-coarse:block pointer-coarse:py-2.5"
                  >
                    {titleOf(slug)}
                  </Link>
                ) : (
                  <span id={`kept-${slug}`} tabIndex={-1}>
                    {titleOf(slug)}
                  </span>
                )}
              </h2>
              <p className="text-t1 text-ink-2">{names[slug]?.course}</p>
              {note.trim() ? <p className="cap mt-2 whitespace-pre-wrap wrap-anywhere">{note}</p> : null}
              <div className="flex flex-wrap items-center gap-x-6">
                {note.trim() && names[slug] ? (
                  <Link
                    href={`/lessons/${slug}#lesson-note`}
                    prefetch={false}
                    aria-label={`Edit note on ${titleOf(slug)}`}
                    className="inline-flex min-h-11 items-center underline underline-offset-4"
                  >
                    Edit note
                  </Link>
                ) : null}
                {note.trim() && !names[slug] ? (
                  <button type="button" className="btn-text" onClick={() => deleteNote(slug, note)}>
                    Delete note
                  </button>
                ) : null}
                {saved ? (
                  <button
                    type="button"
                    className="btn-text"
                    aria-label={`Remove from saved: ${titleOf(slug)}`}
                    onClick={() => unsave(slug)}
                  >
                    Remove from saved
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
