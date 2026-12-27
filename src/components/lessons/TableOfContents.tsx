"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type TocEntry = { id: string; text: string; html?: string };

/** A lesson with fewer `##` sections than this gets no contents list. */
const MIN_HEADINGS = 4;

const EMPTY_ENTRIES: TocEntry[] = [];

/** A heading with math is copied as markup: its plain text loses subscripts. */
function headingHtml(heading: Element): string | undefined {
  if (!heading.querySelector("math")) return undefined;
  const copy = heading.cloneNode(true) as Element;
  copy.querySelector("[data-section-link]")?.remove();
  // A link may not sit inside the list's own link.
  for (const link of copy.querySelectorAll("a")) link.replaceWith(...link.childNodes);
  return copy.innerHTML;
}

function readHeadings(containerId: string): TocEntry[] {
  const container = document.getElementById(containerId);
  if (!container) return [];
  return Array.from(container.querySelectorAll<HTMLHeadingElement>("h2"))
    .filter((el) => el.id)
    .map((el) => ({ id: el.id, text: el.textContent?.trim() ?? "", html: headingHtml(el) }));
}

function EntryText({ entry }: { entry: TocEntry }) {
  if (!entry.html) return entry.text;
  // MathML drops out of a link's accessible name, so it says the plain text.
  return (
    <>
      <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: entry.html }} />
      <span className="sr-only">{entry.text}</span>
    </>
  );
}

/**
 * The lesson's `##` sections, read from the ids rehype-slug stamped onto them.
 *
 * This component stays mounted when the reader moves to another lesson, so the
 * read happens in an effect keyed on the route, after the new lesson is in the
 * DOM. Never read during render: at that point the page still holds the
 * previous lesson. A list read for another route is not returned at all: the
 * answer is `null` until this route's headings have been read.
 */
function useHeadings(containerId: string): TocEntry[] | null {
  const pathname = usePathname();
  const [read, setRead] = useState<{ pathname: string; entries: TocEntry[] } | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      setRead({ pathname, entries: readHeadings(containerId) })
    );
    return () => cancelAnimationFrame(frame);
  }, [containerId, pathname]);

  return read?.pathname === pathname ? read.entries : null;
}

/**
 * The id of the section being read: the last heading that has reached the top
 * part of the window, or `null` above the first one.
 *
 * Measured from positions on every scroll frame, so it is right after a jump
 * and on the way back up. Watching for headings to enter a band is not: it
 * hears nothing while the reader is inside a long section.
 */
export function useActiveHeading(entries: TocEntry[]): string | null {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    // Below the threshold nothing renders, so there is no one to tell.
    if (entries.length < MIN_HEADINGS) return undefined;
    const headingEls = entries
      .map((entry) => document.getElementById(entry.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (headingEls.length === 0) return undefined;

    let frame = 0;
    const update = () => {
      frame = 0;
      // Never above where an in-page link parks its heading (`scroll-margin-top`),
      // or the section a reader has just chosen would not count as reached.
      const parked = parseFloat(getComputedStyle(headingEls[0]).scrollMarginTop) || 0;
      const line = Math.max(window.innerHeight * 0.3, parked + 8);
      let current: string | null = null;
      for (const el of headingEls) {
        if (el.getBoundingClientRect().top > line) break;
        current = el.id;
      }
      setActiveId(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [entries]);

  return activeId;
}

function useToc(containerId: string) {
  const read = useHeadings(containerId);
  const entries = read ?? EMPTY_ENTRIES;
  const activeId = useActiveHeading(entries);

  return { entries, activeId, isRead: read !== null, hasEnoughHeadings: entries.length >= MIN_HEADINGS };
}

/** The contents rail at the left of the lesson, from 1100px up. */
export function TableOfContentsDesktop({ containerId }: { containerId: string }) {
  const { entries, activeId, hasEnoughHeadings } = useToc(containerId);
  if (!hasEnoughHeadings) return null;

  return (
    <nav
      aria-label="On this page"
      // The padding, taken back by the margin, keeps the focus ring inside the
      // box that scrolls.
      className="rail sticky top-22 -mx-1.5 mt-14.5 max-h-[calc(100dvh-6.5rem)] self-start overflow-y-auto p-1.5 max-[1100px]:hidden"
    >
      <p className="mb-2.5 font-semibold">On this page</p>
      <ol>
        {entries.map((entry) => (
          <li key={entry.id}>
            <a href={`#${entry.id}`} aria-current={activeId === entry.id ? "location" : undefined}>
              <EntryText entry={entry} />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The same list as one ruled row under the lesson head, below 1100px. */
export function TableOfContentsMobile({ containerId }: { containerId: string }) {
  const { entries, activeId, isRead, hasEnoughHeadings } = useToc(containerId);
  if (isRead && !hasEnoughHeadings) return null;

  return (
    // Served hidden before the headings are read, so the row already has its
    // height and the lesson text does not jump down under a reader.
    <nav aria-label="On this page" className={`mt-5.5 min-[1100px]:hidden${isRead ? "" : " invisible"}`}>
      <details data-toc-toggle="" className="group border-y border-rule">
        <summary className="flex list-none items-center justify-between gap-4 py-3.5 [&::-webkit-details-marker]:hidden">
          <span className="font-semibold">
            On this page
            <span
              aria-hidden="true"
              data-decorative=""
              className="ml-3 inline-block size-2 -translate-y-0.5 rotate-45 border-r-2 border-b-2 border-ink group-open:translate-y-0.5 group-open:rotate-225"
            />
          </span>
          <span className="text-t1 text-ink-2">{isRead ? `${entries.length} sections` : null}</span>
        </summary>
        <ol className="columns-[2_18.75rem] gap-x-8 pb-3.5 leading-[1.35]">
          {entries.map((entry) => (
            <li key={entry.id} className="break-inside-avoid">
              <a
                href={`#${entry.id}`}
                aria-current={activeId === entry.id ? "location" : undefined}
                className="block border-l-3 border-transparent py-3 pl-3.5 text-ink-2 no-underline aria-[current]:border-ink aria-[current]:font-semibold aria-[current]:text-ink"
              >
                <EntryText entry={entry} />
              </a>
            </li>
          ))}
        </ol>
      </details>
    </nav>
  );
}
