import Link from "next/link";
import { getEntriesForLesson } from "@/lib/content/currentQuantum/registry";
import { formatEntryDate } from "./dateUtils";
import { SOURCE_LINK } from "./EntryRow";

/**
 * The entries that point at a lesson, listed under it. Renders nothing for a
 * lesson with none. The summaries stay on `/current-quantum`.
 */
export function RelatedCurrentQuantum({ lessonSlug }: { lessonSlug: string }) {
  const entries = getEntriesForLesson(lessonSlug);
  if (entries.length === 0) return null;

  return (
    <section aria-labelledby="current-quantum-heading" className="mt-(--gap-section) max-w-measure">
      <h2 id="current-quantum-heading">Current Quantum</h2>
      {entries.map((entry) => (
        <article key={entry.slug} className="border-b border-rule pt-5 pb-2 first-of-type:pt-4">
          <h3 className="text-t3 font-semibold leading-[1.3] tracking-normal">
            <Link href={`/current-quantum#${entry.slug}`} className="underline">{entry.title}</Link>
          </h3>
          <p className="small mt-1">
            <time dateTime={entry.date}>{formatEntryDate(entry.date)}</time>
          </p>
          <p className="mt-2 text-pretty font-serif text-t3 leading-[1.55]">{entry.whyThisMatters}</p>
          <p className="flex items-baseline gap-1.5">
            Source:
            <a href={entry.source.url} target="_blank" rel="noopener noreferrer" className={SOURCE_LINK}>
              {entry.source.name}
              <span className="sr-only">, for {entry.title}</span>
            </a>
          </p>
        </article>
      ))}
    </section>
  );
}
