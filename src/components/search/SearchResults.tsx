"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type RefObject,
} from "react";
import { flushSync } from "react-dom";
import { parseRecent, RECENT_KEY } from "@/lib/learning/recent";
import type { SearchEntry, SearchEntryType } from "@/lib/search/types";
import { cn } from "@/lib/utils";
import {
  described,
  KINDS,
  summary,
  totalOf,
  where,
} from "./resultText";
import type { useResults } from "./useResults";
import type { Search } from "./useSearch";

/*
 * Everything under a search field, set like the index of a book. The overlay
 * and /search both draw it.
 *
 * Result links do not prefetch: dozens are on screen at once and they change
 * with every keystroke.
 */

/** Rows of a kind before "Show all": few enough that the first rows of the next
 *  kind are on the first screen. */
const ROWS_OF_MANY_KINDS = 3;
const ROWS_OF_ONE_KIND = 8;

/** No button for the sake of one more row. */
const rowsShown = (total: number, kinds: number) => {
  const rows = kinds > 1 ? ROWS_OF_MANY_KINDS : ROWS_OF_ONE_KIND;
  return total <= rows + 1 ? total : rows;
};

const NEWCOMER = { href: "/start", label: "Where to start", hint: "A few questions, then one lesson" };

const START_ROUTES = [
  NEWCOMER,
  { href: "/glossary", label: "Glossary", hint: "Look a word up" },
  { href: "/lessons", label: "All lessons", hint: "Listed under their courses" },
  { href: "/map", label: "Concept map", hint: "See how ideas connect" },
];

const NO_RESULT_ROUTES = [
  NEWCOMER,
  { href: "/glossary", label: "Glossary", hint: "Look a word up" },
  { href: "/learn", label: "Courses", hint: "Every course, from the start" },
  { href: "/report", label: "Report a mistake", hint: "Or say what’s missing" },
];

const ROW_LINK = "group -mx-3 block px-3 no-underline focus-visible:-outline-offset-3";

/** A click that opens the link here, not in a new tab or window. */
const staysHere = (event: MouseEvent) =>
  !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);

/** The addresses of the lessons last opened here, newest first. */
function recentHrefs(): string[] {
  try {
    return parseRecent(window.localStorage.getItem(RECENT_KEY)).map((visit) => `/lessons/${visit.slug}`);
  } catch {
    return [];
  }
}

/** Down from a field goes to the first thing below it that can be taken. */
export function focusFirstStop(body: HTMLElement | null) {
  body?.querySelector<HTMLElement>("[data-search-stop]")?.focus();
}

type SearchResultsProps = ReturnType<typeof useResults> & {
  query: string;
  search: Search;
  bodyRef: RefObject<HTMLDivElement | null>;
  fieldRef: RefObject<HTMLInputElement | null>;
  /** Searches for other words, from "Did you mean". */
  onQuery: (next: string) => void;
  /** Searches for the words as typed, after a word was replaced. */
  onExact: () => void;
  /** A link was followed in this tab. */
  onFollow?: (href: string) => void;
  /** What scrolls; the window when absent. */
  scroller?: RefObject<HTMLElement | null>;
  /** Where the results pass out of sight, in pixels from the top. */
  topEdge: () => number;
  initialExpanded?: SearchEntryType[];
  onExpand?: (expanded: SearchEntryType[]) => void;
  asideClass: string;
  keys: string;
};

export function SearchResults({
  query,
  search,
  ranked,
  suggestion,
  notice,
  corrected,
  exact,
  status,
  bodyRef,
  fieldRef,
  onQuery,
  onExact,
  onFollow,
  scroller,
  topEdge,
  initialExpanded = [],
  onExpand,
  asideClass,
  keys,
}: SearchResultsProps) {
  // /search and the overlay can both be drawn, so no id is a fixed string.
  const uid = useId();
  const [expanded, setExpanded] = useState<SearchEntryType[]>(initialExpanded);
  /** The kind at the top of the scrolled results; `null` is the first one. */
  const [kindInView, setKindInView] = useState<SearchEntryType | null>(null);
  const asked = `${exact} ${query}`;
  const [shownFor, setShownFor] = useState(asked);
  if (shownFor !== asked) {
    setShownFor(asked);
    setExpanded([]);
    setKindInView(null);
  }

  // Titles come from the index, so a renamed lesson is never listed by its old name.
  const [opened] = useState(recentHrefs);
  const recent = opened.flatMap((href) => search.engine?.lesson(href) ?? []);

  const groups = (ranked?.groups ?? []).map(({ type, matches }, _, all) => {
    const isExpanded = expanded.includes(type);
    const total = matches.length;
    const rows = rowsShown(total, all.length);
    return {
      type,
      total,
      rows,
      isExpanded,
      visible: (isExpanded ? matches : matches.slice(0, rows)).map((match) => match.entry),
    };
  });
  const hasResults = ranked !== null && totalOf(ranked.groups) > 0;
  const currentKind = kindInView ?? groups[0]?.type;

  // Every change is reported, the reset for a new query too.
  const report = useRef(onExpand);
  useEffect(() => {
    report.current = onExpand;
  });
  useEffect(() => {
    report.current?.(expanded);
  }, [expanded]);

  const edge = useRef(topEdge);
  useEffect(() => {
    edge.current = topEdge;
  });

  useEffect(() => {
    const box = scroller?.current;
    const target: HTMLElement | Window = box ?? window;
    function handleScroll() {
      const sections = Array.from(bodyRef.current?.querySelectorAll<HTMLElement>("section[data-kind]") ?? []);
      const page = box ?? document.documentElement;
      const atEnd = page.scrollTop > 0 && page.scrollTop + page.clientHeight >= page.scrollHeight - 2;
      const line = edge.current() + 40;
      const inView = atEnd
        ? sections.at(-1)
        : sections.findLast((section) => section.getBoundingClientRect().top <= line);
      setKindInView((inView?.dataset.kind as SearchEntryType) ?? null);
    }
    target.addEventListener("scroll", handleScroll, { passive: true });
    return () => target.removeEventListener("scroll", handleScroll);
  }, [scroller, bodyRef]);

  /** Result rows and "show all" buttons, in the order they are on screen. */
  function stops(): HTMLElement[] {
    return Array.from(bodyRef.current?.querySelectorAll<HTMLElement>("[data-search-stop]") ?? []);
  }

  function handleStopKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const all = stops();
    const position = all.indexOf(event.currentTarget);
    if (event.key === "ArrowDown") all[position + 1]?.focus();
    else (position === 0 ? fieldRef.current : all[position - 1])?.focus();
  }

  function jumpTo(type: SearchEntryType) {
    const section = bodyRef.current?.querySelector<HTMLElement>(`section[data-kind="${type}"]`);
    if (!section) return;
    section.querySelector<HTMLElement>("[data-search-stop]")?.focus({ preventScroll: true });
    (scroller?.current ?? window).scrollBy({ top: section.getBoundingClientRect().top - topEdge() });
    setKindInView(type);
  }

  /** Opening a group takes focus to the first row it adds, which would
   *  otherwise sit behind the button in Tab order. */
  function toggleGroup(type: SearchEntryType, rows: number, button: HTMLButtonElement) {
    const wasExpanded = expanded.includes(type);
    const next = wasExpanded ? expanded.filter((kind) => kind !== type) : [...expanded, type];
    flushSync(() => setExpanded(next));
    if (wasExpanded) button.scrollIntoView({ block: "nearest" });
    else button.closest("section")?.querySelectorAll<HTMLElement>("a[data-search-stop]")[rows]?.focus();
  }

  const followed = (href: string) => (event: MouseEvent) => {
    if (staysHere(event)) onFollow?.(href);
  };

  const routes = (list: typeof START_ROUTES) => (
    <ul className="rows mt-4.5">
      {list.map((route) => (
        <li key={route.href}>
          <Link
            data-search-stop
            href={route.href}
            prefetch={false}
            onClick={followed(route.href)}
            onKeyDown={handleStopKeyDown}
            className={cn(
              ROW_LINK,
              "grid min-h-13 grid-cols-[8.75rem_minmax(0,1fr)] items-baseline gap-x-3.5 pt-3.5 pb-3 min-[701px]:grid-cols-[11.25rem_minmax(0,1fr)] min-[701px]:gap-x-6"
            )}
          >
            <b className="text-t3 leading-tight group-hover:underline">{route.label}</b>
            <span className="font-serif text-t2 leading-[1.4] text-ink-2">{route.hint}</span>
          </Link>
        </li>
      ))}
    </ul>
  );

  let main;
  if (!query.trim()) {
    main = (
      <>
        <p className="cap max-w-160 pt-6 lg:pt-8">
          Type a word or a few. This searches the glossary, lessons, problems, simulators, courses, tracks,
          Current Quantum and pages such as Review.
        </p>
        {recent.length > 0 ? (
          <section aria-labelledby={`${uid}-recent`} className="pt-6 lg:pt-8">
            <h2 id={`${uid}-recent`} className="border-b border-rule pb-2 text-t4 leading-tight tracking-[-0.01em]">
              Lessons you opened last
            </h2>
            <ul>
              {recent.map((entry) => (
                <li key={entry.href} className="border-b border-rule">
                  <Link
                    data-search-stop
                    href={entry.href}
                    prefetch={false}
                    onClick={followed(entry.href)}
                    onKeyDown={handleStopKeyDown}
                    className={cn(ROW_LINK, "min-h-13 pt-[0.8125rem] pb-3")}
                  >
                    <b className="block text-t3 leading-tight decoration-1 underline-offset-4 wrap-anywhere group-hover:underline">
                      {entry.title}
                    </b>
                    {entry.course ? (
                      <span className="mt-0.5 block text-t1 leading-[1.45] text-ink-2">{entry.course}</span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <div className="max-w-160 pt-2">{routes(START_ROUTES)}</div>
      </>
    );
  } else if (status === "loading") {
    main = null;
  } else if (status === "error") {
    main = (
      <div className="pt-6 lg:pt-8">
        <p className="cap mb-4.5 max-w-160">
          {typeof navigator !== "undefined" && !navigator.onLine
            ? "You’re offline. Connect again, then load the index."
            : "Check your connection, then load it again."}
        </p>
        <button
          type="button"
          onClick={() => {
            search.retry();
            // The button unmounts, and focus must not fall to the top of the page.
            fieldRef.current?.focus();
          }}
          className="btn"
        >
          Try loading it again
        </button>
        <p className="cap mt-4.5">
          Or browse the{" "}
          <Link href="/glossary" prefetch={false} onClick={followed("/glossary")} className="underline">
            glossary
          </Link>{" "}
          and the{" "}
          <Link href="/lessons" prefetch={false} onClick={followed("/lessons")} className="underline">
            list of lessons
          </Link>
          .
        </p>
      </div>
    );
  } else if (!hasResults) {
    main = (
      <div className="max-w-160 pt-6 lg:pt-8">
        {suggestion ? (
          <button
            data-search-stop
            type="button"
            onKeyDown={handleStopKeyDown}
            onClick={() => {
              onQuery(suggestion);
              fieldRef.current?.focus();
            }}
            className="mb-4.5 min-h-11 max-w-full rounded-[3px] text-left text-t4 font-medium wrap-anywhere"
          >
            Did you mean <b className="underline decoration-1 underline-offset-4">{suggestion}</b>?
          </button>
        ) : null}
        <p className="cap wrap-anywhere">
          {exact ? `No page has “${query.trim()}” as typed. ` : "Nothing on the site matches. "}
          Try another word or spelling, or start from one of these.
        </p>
        {routes(NO_RESULT_ROUTES)}
      </div>
    );
  } else {
    main = (
      <>
        {notice ? (
          <div className="max-w-160 pt-5 wrap-anywhere lg:pt-6">
            <p className="cap">{notice}</p>
            {corrected ? (
              <button
                type="button"
                data-search-stop
                onKeyDown={handleStopKeyDown}
                onClick={() => {
                  onExact();
                  fieldRef.current?.focus();
                }}
                className="min-h-11 max-w-full rounded-[3px] text-left text-t1 underline decoration-1 underline-offset-4"
              >
                Search for “{query.trim()}” as typed
              </button>
            ) : null}
          </div>
        ) : null}
        <nav
          aria-label="Result kinds"
          className="flex flex-wrap gap-x-5.5 border-b border-rule py-1 text-t1 lg:hidden"
        >
          {groups.map(({ type, total }) => (
            <button key={type} type="button" onClick={() => jumpTo(type)} className="flex min-h-11 items-center gap-1.5">
              <span className="underline decoration-1 underline-offset-4">{KINDS[type].label}</span>
              <span className="text-ink-2">{total}</span>
            </button>
          ))}
        </nav>
        {groups.map(({ type, visible, total, rows, isExpanded }) => (
          <section key={type} data-kind={type} aria-labelledby={`${uid}-kind-${type}`} className="pt-6 lg:pt-8">
            <h2
              id={`${uid}-kind-${type}`}
              className="border-b border-rule pb-2 text-t4 leading-tight tracking-[-0.01em]"
            >
              {KINDS[type].label}{" "}
              <span className="ml-2 text-t1 font-normal tracking-normal text-ink-2">{total}</span>
            </h2>
            <ul id={`${uid}-results-${type}`}>
              {visible.map((entry, position) => (
                <li key={`${entry.href}-${entry.title}`} className="border-b border-rule">
                  <ResultLink
                    entry={entry}
                    id={`${uid}-${type}-${position}`}
                    onClick={followed(entry.href)}
                    onKeyDown={handleStopKeyDown}
                  />
                </li>
              ))}
            </ul>
            {total > rows ? (
              <button
                type="button"
                data-search-stop
                onClick={(event) => toggleGroup(type, rows, event.currentTarget)}
                onKeyDown={handleStopKeyDown}
                aria-expanded={isExpanded}
                aria-controls={`${uid}-results-${type}`}
                className="mt-1 min-h-11 rounded-[3px] text-t1 underline decoration-1 underline-offset-4"
              >
                {isExpanded ? `Show fewer ${KINDS[type].noun}` : `Show all ${total} ${KINDS[type].noun}`}
              </button>
            ) : null}
          </section>
        ))}
      </>
    );
  }

  return (
    <div
      ref={bodyRef}
      className="wrap pb-11 lg:grid lg:grid-cols-[calc(var(--rail)+var(--rail-gap))_minmax(0,60.75rem)] lg:pb-15"
    >
      <div className={cn("sticky mt-8 hidden self-start pr-11 text-t1 leading-snug lg:block", asideClass)}>
        {hasResults ? (
          <>
            <nav aria-label="Result kinds">
              <ol>
                {groups.map(({ type, total }) => (
                  <li key={type}>
                    <button
                      type="button"
                      onClick={() => jumpTo(type)}
                      aria-current={type === currentKind ? "true" : undefined}
                      className="flex min-h-11 w-full items-center justify-between gap-2 border-l border-rule pl-4 text-left text-ink-2 hover:underline focus-visible:-outline-offset-3 aria-[current]:border-l-[3px] aria-[current]:border-ink aria-[current]:pl-3.5 aria-[current]:font-semibold aria-[current]:text-ink"
                    >
                      <span>{KINDS[type].label}</span>
                      <span>{total}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
            <p className="mt-4.5 text-ink-2">{keys}</p>
          </>
        ) : null}
      </div>
      <div className="min-w-0">{main}</div>
    </div>
  );
}

function ResultLink({
  entry,
  id,
  onClick,
  onKeyDown,
}: {
  entry: SearchEntry;
  id: string;
  onClick: (event: MouseEvent) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}) {
  const places = where(entry);
  return (
    <Link
      data-search-stop
      // Named by the title alone, not by everything in the row.
      aria-labelledby={id}
      aria-describedby={`${id}-about`}
      href={entry.href}
      prefetch={false}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={cn(
        ROW_LINK,
        "min-h-13 pt-[0.8125rem] pb-3 min-[701px]:grid min-[701px]:grid-cols-[minmax(0,1fr)_9rem] min-[701px]:content-center min-[701px]:gap-x-8 lg:grid-cols-[minmax(0,1fr)_16.25rem]"
      )}
    >
      <b
        id={id}
        className="block text-t3 leading-tight decoration-1 underline-offset-4 wrap-anywhere group-hover:underline"
      >
        {entry.title}
      </b>
      <span id={`${id}-about`} hidden>
        {described(entry)}
      </span>
      {/* A line each in the right column; "Track / Course" on a phone. */}
      {places.length > 0 ? (
        <div className="text-t1 leading-[1.45] text-ink-2 max-[701px]:pt-0.5 min-[701px]:col-start-2 min-[701px]:row-span-2 min-[701px]:row-start-1 min-[701px]:pt-[3px]">
          {places.map((part, position) => (
            <span key={position} className="min-[701px]:block">
              {position > 0 ? <span className="min-[701px]:hidden"> / </span> : null}
              {part}
            </span>
          ))}
        </div>
      ) : null}
      {/* One line, two on a phone. No `block` here: it would override the
          display the clamp needs. */}
      {entry.descriptionHtml ? (
        <div
          className="mt-0.5 truncate font-serif text-t2 leading-[1.42] text-ink-2 max-[701px]:line-clamp-2 max-[701px]:whitespace-normal min-[701px]:col-start-1"
          dangerouslySetInnerHTML={{ __html: entry.descriptionHtml }}
        />
      ) : (
        <div
          className={cn(
            "mt-0.5 truncate leading-[1.42] text-ink-2 max-[701px]:line-clamp-2 max-[701px]:whitespace-normal min-[701px]:col-start-1",
            // A problem's line is a label, not prose.
            entry.type === "problem" ? "text-t1" : "font-serif text-t2"
          )}
        >
          {summary(entry)}
        </div>
      )}
    </Link>
  );
}
