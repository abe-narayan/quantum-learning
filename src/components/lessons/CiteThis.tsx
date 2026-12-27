"use client";

import { useState } from "react";
import { dayOf, dayString } from "@/lib/learning/days";
import { bibtex, plainCitation } from "./CiteThis.format";
import { FootSummary } from "./LessonNote";
import { PrintLesson } from "./PrintLesson";

/** The foot of a lesson: how to cite it, hand it out or link to it. */
export function CiteThis({ title, url }: { title: string; url: string }) {
  // Set on first opening: the date is the reader's, which the server cannot know.
  const [accessed, setAccessed] = useState<string | null>(null);
  const [status, setStatus] = useState("");

  const citations = accessed
    ? [
        { name: "citation", label: "Citation", text: plainCitation({ title, url, accessed }) },
        { name: "BibTeX", label: "BibTeX", text: bibtex({ title, url, accessed }) },
      ]
    : [];

  async function copy(name: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(`Copied the ${name}.`);
    } catch {
      setStatus("This browser would not copy. Select the text and copy it by hand.");
    }
  }

  return (
    <details
      className="group max-w-measure border-y border-rule print:hidden"
      onToggle={(event) => {
        if (event.currentTarget.open) setAccessed(dayString(dayOf(Date.now())));
      }}
    >
      <FootSummary>Cite or print this lesson</FootSummary>
      <div className="pb-4">
        <p className="cap mb-3">You can use this lesson for free. Just give credit, for example with this line:</p>
        {citations.map(({ name, label, text }) => (
          <div key={name} className="border-t border-rule pt-3 pb-1">
            <p className="text-t1 text-ink-2">{label}</p>
            {name === "BibTeX" ? (
              <pre className="mt-1 text-t1 whitespace-pre-wrap wrap-anywhere">{text}</pre>
            ) : (
              <p className="cap mt-1 wrap-anywhere">{text}</p>
            )}
            <button type="button" className="btn-text" onClick={() => copy(name, text)}>
              Copy {name}
            </button>
          </div>
        ))}
        <p role="status" className="text-t1 text-ink-2">
          {status}
        </p>
        <div className="flex flex-wrap items-center gap-x-6 border-t border-rule pt-2">
          <PrintLesson />
          <a
            href={`https://classroom.google.com/share?url=${encodeURIComponent(url)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            Share to Google Classroom
          </a>
        </div>
      </div>
    </details>
  );
}
