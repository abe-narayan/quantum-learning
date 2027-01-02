import Link from "next/link";
import { splitSummary } from "@/lib/content/currentQuantum/splitSummary";
import type { CurrentQuantumEntry } from "@/lib/content/currentQuantum/types";
import { formatDayMonth, formatEntryDate } from "./dateUtils";
import { SUBJECT_LABELS, subjectId } from "./subjects";

const PROSE = "mt-3 wrap-break-word text-pretty font-serif text-t3 leading-[1.55] max-[700px]:leading-normal";

/** An inline link with a 44 px touch area, for a flex row. */
export const SOURCE_LINK = "min-h-11 min-w-11 py-2.5 underline";

/** Plus when closed, minus when open, in the ink of the label beside it. */
const DISCLOSURE_MARK =
  "relative size-3.5 flex-none before:absolute before:inset-x-0 before:top-[6.5px] before:border-t before:border-current after:absolute after:inset-y-0 after:left-[6.5px] after:border-l after:border-current group-open:after:hidden";

/**
 * One entry of the reading list: date and subject in the rail, the text in the
 * figure column, a hairline under the text only.
 */
export function EntryRow({ entry, lessonTitle }: { entry: CurrentQuantumEntry; lessonTitle: string }) {
  const { lead, rest } = splitSummary(entry.summary);

  return (
    <article
      id={entry.slug}
      data-subject={subjectId(entry.category)}
      className="col-span-full pt-8 max-[700px]:pt-6 min-[701px]:grid min-[701px]:grid-cols-[9.5rem_minmax(0,1fr)] min-[701px]:gap-x-8 min-[1100px]:grid-cols-[var(--rail)_minmax(0,1fr)] min-[1100px]:gap-x-(--rail-gap)"
    >
      <p className="leading-[1.35] max-[700px]:mb-2 max-[700px]:flex max-[700px]:items-baseline max-[700px]:gap-3.5 min-[701px]:pt-0.5 min-[701px]:text-right">
        <time dateTime={entry.date} className="block text-t3 font-semibold max-[700px]:text-t2">
          {formatDayMonth(entry.date)}
        </time>
        <span className="small block min-[701px]:mt-1">{SUBJECT_LABELS[entry.category]}</span>
      </p>

      <div className="@container max-w-measure border-b border-rule pb-5 max-[700px]:pb-4">
        <h3 className="text-t3 font-semibold leading-[1.3] tracking-normal">{entry.title}</h3>
        <p className={PROSE}>{lead}</p>
        {/* Each link is 44 px high by its own padding, so stacked targets never overlap. */}
        <div className="mt-1 flex flex-wrap gap-x-7">
          <p className="flex items-baseline gap-1.5 @max-[14em]:flex-wrap">
            Lesson:
            <Link href={`/lessons/${entry.relatedLessonSlug}`} className={SOURCE_LINK}>
              {lessonTitle.replaceAll("'", "’")}
            </Link>
          </p>
          <p className="flex items-baseline gap-1.5 @max-[14em]:flex-wrap">
            Source:
            <a href={entry.source.url} target="_blank" rel="noopener noreferrer" className={SOURCE_LINK}>
              {entry.source.name}
              <span className="sr-only">, for {entry.title}</span>
            </a>
          </p>
          {entry.preprints ? (
            <p className="flex items-baseline gap-1.5 @max-[14em]:flex-wrap">
              Preprints:
              <span className="flex flex-wrap gap-x-5">
                {entry.preprints.map((preprint) => (
                  <a key={preprint.url} href={preprint.url} target="_blank" rel="noopener noreferrer" className={SOURCE_LINK}>
                    {preprint.name}
                  </a>
                ))}
              </span>
            </p>
          ) : null}
          {entry.updated ? (
            <p className="py-2.5">
              Updated <time dateTime={entry.updated}>{formatEntryDate(entry.updated)}</time>
            </p>
          ) : null}
        </div>
        <details className="group">
          <summary className="inline-flex min-h-11 list-none items-center gap-3 font-semibold underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
            Read more<span className="sr-only"> about {entry.title}</span>
            <span aria-hidden="true" className={DISCLOSURE_MARK} />
          </summary>
          {rest ? <p className={PROSE}>{rest}</p> : null}
          <p className={PROSE}>
            <b className="font-semibold">Why it matters.</b> {entry.whyThisMatters}
          </p>
        </details>
      </div>
    </article>
  );
}
