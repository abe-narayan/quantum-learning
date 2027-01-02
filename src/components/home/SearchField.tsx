"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useSyncExternalStore, type FormEvent, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { Announce } from "@/components/search/Announce";
import { focusDestination } from "@/components/search/focusDestination";
import { firstResults, KINDS, searchHref, totalOf } from "@/components/search/resultText";
import { useResults } from "@/components/search/useResults";
import { useSearch } from "@/components/search/useSearch";
import styles from "./library.module.css";

const SHOWN = 5;
const LIST_ID = "home-search-list";
/** What the list takes under the field at most, in pixels. */
const LIST_ROOM = 460;

/* The words typed here are kept in this history entry, so that Back finds them. */
const keptQuery = () => (window.history.state as { sqHome?: string } | null)?.sqHome ?? "";
const neverChanges = () => () => {};

function keep(query: string) {
  // Once a link has been followed, the entry is another page's.
  if (window.location.pathname !== "/" || query === keptQuery()) return;
  window.history.replaceState({ ...window.history.state, sqHome: query }, "");
}

type Option = { key: string; title: string; detail?: string; href?: string; run?: () => void };

/**
 * The site's search. Enter or the button goes to /search; while the reader
 * types, the first five results stand under the field (the ARIA combobox
 * pattern). The index is fetched when the field gets focus.
 */
export function SearchField() {
  // `null` until the reader types here.
  const [edited, setQuery] = useState<string | null>(null);
  const kept = useSyncExternalStore(neverChanges, keptQuery, () => "");
  const query = edited ?? kept;
  const [wanted, setWanted] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const search = useSearch(wanted);
  const results = useResults(search, query);
  const { ranked, suggestion, status } = results;

  const typed = query.trim();
  const found = ranked ? firstResults(ranked.groups, SHOWN) : [];
  const options: Option[] = found.map((entry) => ({
    key: `${entry.href}-${entry.title}`,
    title: entry.title,
    detail: [KINDS[entry.type].one, entry.course].filter(Boolean).join(" · "),
    href: entry.href,
  }));
  if (ranked && found.length > 0) {
    const total = totalOf(ranked.groups);
    options.push({
      key: "all",
      title: total === 1 ? "Open the results page" : `See all ${total} results`,
      href: searchHref(typed),
    });
  }
  if (results.corrected) {
    options.push({ key: "exact", title: `Search for “${typed}” as typed`, href: searchHref(typed, true) });
  }
  if (status === "error") options.push({ key: "retry", title: "Try loading it again", run: search.retry });
  if (suggestion) {
    options.push({ key: "suggestion", title: `Did you mean ${suggestion}?`, run: () => change(suggestion) });
  }

  const open = focused && !dismissed && typed !== "";
  const current = open && active < options.length ? active : -1;
  const note =
    status === "loading"
      ? "Loading the search index"
      : status === "error"
        ? "The search index didn’t load."
        : found.length === 0
          ? `Nothing found for “${typed}”. Press Enter for other places to look.`
          : results.notice;

  function change(next: string) {
    setQuery(next);
    setWanted(true);
    setFocused(true);
    setDismissed(false);
    setActive(-1);
  }

  /** Moves the page up as far as the list needs to fit below the field, and on
   *  a phone, where the keyboard will cover half the screen, all the way. */
  function raise() {
    const field = inputRef.current;
    if (!field) return;
    const { top, bottom } = field.getBoundingClientRect();
    const lacking = LIST_ROOM - (window.innerHeight - bottom);
    const free = top - parseFloat(getComputedStyle(field).scrollMarginTop);
    if (lacking > free || window.matchMedia("(pointer: coarse) and (width < 701px)").matches) {
      field.scrollIntoView({ block: "start" });
    } else if (lacking > 0) {
      window.scrollBy({ top: lacking });
    }
  }

  /** The field goes with this page, so focus goes where the link leads:
   *  otherwise the next Tab starts again from the top. */
  function carryFocus(href: string) {
    keep(query);
    focusDestination({ current: href });
  }

  function go(href: string) {
    router.push(href);
    carryFocus(href);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    go(searchHref(inputRef.current?.value ?? query));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!typed || options.length === 0) return;
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      // -1 is the field itself, which the arrows come back to.
      const from = open ? current : -1;
      const places = options.length + 1;
      const next = ((from + 1 + step + places) % places) - 1;
      flushSync(() => {
        setDismissed(false);
        setActive(next);
      });
      // Enter must not act on a row the reader cannot see.
      const chosen = next < 0 ? inputRef.current : document.getElementById(`${LIST_ID}-${next}`);
      chosen?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" && current >= 0) {
      event.preventDefault();
      // A press on the row, so that layout/PageWait sees it too.
      document.getElementById(`${LIST_ID}-${current}`)?.click();
    } else if (event.key === "Escape" && open) {
      // A second press empties the field, as the browser does by itself.
      event.preventDefault();
      setDismissed(true);
      setActive(-1);
    }
  }

  return (
    <div className={styles.search}>
      {/* Without JavaScript the form still lands on /search?q=. */}
      <form role="search" action="/search" method="get" onSubmit={submit} className={styles.searchRow}>
        <input
          ref={inputRef}
          type="search"
          name="q"
          className="field"
          role="combobox"
          aria-label="Search StudyQuantum"
          aria-autocomplete="list"
          aria-expanded={open && options.length > 0}
          aria-controls={LIST_ID}
          aria-activedescendant={current >= 0 ? `${LIST_ID}-${current}` : undefined}
          placeholder="Qubit, tunneling, Grover"
          autoComplete="off"
          enterKeyHint="search"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            if (!typed) raise();
            change(event.target.value);
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            setWanted(true);
            setFocused(true);
            if (search.failed) search.retry();
          }}
          onBlur={() => {
            keep(query);
            setFocused(false);
            setActive(-1);
          }}
        />
        <button type="submit" className={styles.searchButton}>
          Search
        </button>
      </form>
      <div
        className={styles.popup}
        hidden={!open}
        // A press in the list must leave focus in the field.
        onMouseDown={(event) => {
          if (event.button === 0) event.preventDefault();
        }}
      >
        {note ? <p className={styles.popupNote}>{note}</p> : null}
        <ul id={LIST_ID} role="listbox" aria-label="Suggestions">
          {options.map((option, position) => {
            const shared = {
              id: `${LIST_ID}-${position}`,
              role: "option",
              "aria-selected": position === current,
              className: styles.option,
              onMouseMove: () => setActive(position),
            };
            const words = (
              <>
                <b>{option.title}</b>
                {option.detail ? <span>{option.detail}</span> : null}
              </>
            );
            return (
              <li key={option.key} role="presentation">
                {option.href ? (
                  <Link
                    {...shared}
                    href={option.href}
                    prefetch={false}
                    tabIndex={-1}
                    onClick={(event) => {
                      // Not when it opens in another tab.
                      if (!(event.metaKey || event.ctrlKey || event.shiftKey)) carryFocus(option.href!);
                    }}
                  >
                    {words}
                  </Link>
                ) : (
                  <div {...shared} onClick={option.run}>
                    {words}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <Announce
        text={
          open
            ? [results.spoken, found.length > 0 ? "Suggestions below, choose with the arrow keys." : ""]
                .filter(Boolean)
                .join(". ")
            : ""
        }
      />
    </div>
  );
}
