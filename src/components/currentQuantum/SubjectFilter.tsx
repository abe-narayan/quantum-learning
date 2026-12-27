"use client";

import { Suspense, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";

export type Subject = {
  id: string;
  label: string;
  count: number;
  /** Years that have an entry on this subject. */
  years: string[];
};

type Props = { subjects: Subject[]; years: string[] };

/**
 * The subject select and the year links. The entries themselves stay server
 * HTML; the chosen subject lives in the address and hides the others with one
 * style rule, so the prose is never sent to the browser twice.
 */
export function SubjectFilter(props: Props) {
  return (
    <Suspense fallback={<Controls {...props} chosen={null} />}>
      <FromAddress {...props} />
    </Suspense>
  );
}

function FromAddress(props: Props) {
  const chosen = useSearchParams().get("subject");
  const linked = useRef<HTMLElement>(null);

  // A link to one entry wins over a filter that would hide it. The scroll
  // waits for the render that takes the style rule away, and it is keyed on
  // that render because development runs every effect twice.
  useEffect(() => {
    if (!chosen) {
      linked.current?.scrollIntoView();
      linked.current = null;
      return;
    }
    const url = new URL(window.location.href);
    const entry = document.getElementById(url.hash.slice(1));
    if (!entry?.dataset.subject || entry.dataset.subject === chosen) return;
    linked.current = entry;
    url.searchParams.delete("subject");
    window.history.replaceState(null, "", url);
  }, [chosen]);

  return <Controls {...props} chosen={chosen} />;
}

function choose(id: string) {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set("subject", id);
  else url.searchParams.delete("subject");
  url.hash = "";
  window.history.replaceState(null, "", url);
}

function Controls({ subjects, years, chosen }: Props & { chosen: string | null }) {
  // Anything else in the address is ignored, which also keeps it out of the rule.
  const subject = subjects.find((s) => s.id === chosen);

  return (
    <>
      {subject ? (
        <style>{`#cq-list article:not([data-subject="${subject.id}"]),#cq-list section:not(:has([data-subject="${subject.id}"])){display:none}`}</style>
      ) : null}

      <div className="mt-7 flex flex-wrap items-center gap-x-3.5 gap-y-2 max-[700px]:mt-5">
        <label htmlFor="cq-subject" className="font-semibold">
          Subject
        </label>
        <select
          id="cq-subject"
          className="field w-auto max-w-full cursor-pointer"
          value={subject?.id ?? ""}
          onChange={(event) => choose(event.target.value)}
        >
          <option value="">All subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <p className="small" role="status">
          {subject ? `${subject.count} entries` : null}
        </p>
      </div>

      {/* Between these widths the column holds all the years only with a narrow gap. */}
      <nav aria-label="Jump to year" className="mt-3 flex flex-wrap gap-x-5 min-[1100px]:max-[1440px]:gap-x-1">
        <span aria-hidden="true" className="flex min-h-11 items-center font-semibold">
          Year
        </span>
        {(subject?.years ?? years).map((year) => (
          <a
            key={year}
            href={`#y${year}`}
            className="flex min-h-11 min-w-11 items-center underline min-[1100px]:max-[1440px]:justify-center"
          >
            {year}
          </a>
        ))}
      </nav>
    </>
  );
}
