"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import type { SearchEntryType } from "@/lib/search/types";
import { cn } from "@/lib/utils";
import { Announce } from "./Announce";
import { COLUMN_PAD, FIELD, STATUS_LINE } from "./classes";
import { PageField, PAGE_FIELD_ID } from "./PageField";
import { searchHref } from "./resultText";
import { focusFirstStop, SearchResults } from "./SearchResults";
import { useResults } from "./useResults";
import { useSearch } from "./useSearch";

/*
 * /search?q=: the same results as the overlay, on a page with an address. The
 * address follows the field (replaced, so one history entry per visit), and
 * what Back needs, the scroll position and the opened groups, is kept in that
 * history entry. Nothing is saved in the browser's storage.
 */

/** How long typing rests before the address is rewritten. Safari refuses
 *  more than 100 history writes in 30 seconds. */
const ADDRESS_MS = 300;

type Kept = { q: string; y: number; expanded: SearchEntryType[]; href: string };

function keptFor(query: string): Kept | null {
  if (typeof window === "undefined") return null;
  const kept = (window.history.state as { sqSearch?: Kept } | null)?.sqSearch;
  return kept?.q === query ? kept : null;
}

/** The plain field that stands here until this has loaded. */
function plainField(): HTMLInputElement | null {
  if (typeof document === "undefined") return null;
  return document.getElementById(PAGE_FIELD_ID) as HTMLInputElement | null;
}

export function SearchPage() {
  const params = useSearchParams();
  const address = params.get("q") ?? "";
  // Words typed into the plain field must not be lost.
  const [query, setQuery] = useState(() => plainField()?.value || address);
  const [kept] = useState(() => keptFor(address.trim()));
  // "Search for the words as typed". Typing anything goes back to the usual way.
  const [exact, setExact] = useState(() => params.get("exact") === "1");
  const [takeFocus] = useState(() => !query || (plainField() !== null && document.activeElement === plainField()));

  // The address changed: by our own writing, or by a link or Back.
  const [seen, setSeen] = useState(address);
  const [written, setWritten] = useState(address);
  if (seen !== address) {
    setSeen(address);
    if (address !== written) {
      setWritten(address);
      setQuery(address);
      setExact(params.get("exact") === "1");
    }
  }

  const fieldRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const expandedRef = useRef<SearchEntryType[]>(kept?.expanded ?? []);
  const restored = useRef(false);
  const search = useSearch(true);
  const results = useResults(search, query, exact);
  const asked = query.trim();

  function writeAddress() {
    const href = searchHref(asked, exact);
    if (href === searchHref(written, params.get("exact") === "1")) return;
    setWritten(asked);
    window.history.replaceState(null, "", href);
  }

  const write = useRef(writeAddress);
  useEffect(() => {
    write.current = writeAddress;
  });

  useEffect(() => {
    const timer = setTimeout(() => write.current(), ADDRESS_MS);
    return () => clearTimeout(timer);
  }, [query, exact]);

  // A link is being followed: write down where the reader was, for Back.
  useEffect(() => {
    function keep(event: MouseEvent) {
      const link = (event.target as Element).closest?.("a[href]");
      if (!link) return;
      write.current();
      const sqSearch: Kept = {
        q: asked,
        y: window.scrollY,
        expanded: expandedRef.current,
        href: link.getAttribute("href")!,
      };
      // The state carries Next's own marks, so the router is not told.
      window.history.replaceState({ ...window.history.state, sqSearch }, "", searchHref(asked, exact));
    }
    document.addEventListener("click", keep, true);
    return () => document.removeEventListener("click", keep, true);
  }, [asked, exact]);

  // Back, or a reload: the same place, with focus on the result that was taken.
  const drawn = results.ranked !== null;
  useLayoutEffect(() => {
    if (!kept || restored.current || !drawn) return;
    restored.current = true;
    window.scrollTo({ top: kept.y, behavior: "instant" });
    bodyRef.current
      ?.querySelector<HTMLElement>(`a[href="${CSS.escape(kept.href)}"]`)
      ?.focus({ preventScroll: true });
  }, [kept, drawn]);

  // With nothing asked, the field is where to start.
  useEffect(() => {
    if (takeFocus && !kept) fieldRef.current?.focus({ preventScroll: true });
  }, [takeFocus, kept]);

  // The title names the query. It is written into React's own text node, so
  // that React can still change it, and again whenever Next draws the head
  // late. A layout effect, so it stops before the next page's title is in.
  useLayoutEffect(() => {
    if (!asked) return;
    const named = `${asked}: search · StudyQuantum`;
    let node: ChildNode | null = null;
    let before: string | null = null;
    function name() {
      const now = document.querySelector("title")?.firstChild;
      if (!now || now.nodeValue === named) return;
      node = now;
      before = now.nodeValue;
      now.nodeValue = named;
    }
    name();
    const observer = new MutationObserver(name);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => {
      observer.disconnect();
      if (node?.nodeValue === named) node.nodeValue = before;
    };
  }, [asked]);

  function change(next: string) {
    setQuery(next);
    setExact(false);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    writeAddress();
    // On a phone the keyboard is in the way of the results.
    if (window.matchMedia("(pointer: coarse)").matches) fieldRef.current?.blur();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    focusFirstStop(bodyRef.current);
  }

  return (
    // Arrow keys and jumps must not leave a row behind the bar.
    <div className="[&_[data-search-stop]]:scroll-my-24">
      <PageField onSubmit={submit}>
        <input
          ref={fieldRef}
          id={PAGE_FIELD_ID}
          type="search"
          name="q"
          value={query}
          onChange={(event) => change(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search a word or a lesson"
          aria-label="Search"
          autoComplete="off"
          enterKeyHint="search"
          spellCheck={false}
          className={FIELD}
        />
      </PageField>
      <div className="wrap">
        <p className={cn(STATUS_LINE, COLUMN_PAD)}>{results.line}</p>
      </div>
      <Announce text={results.spoken} />

      <SearchResults
        {...results}
        query={query}
        search={search}
        bodyRef={bodyRef}
        fieldRef={fieldRef}
        onQuery={change}
        onExact={() => setExact(true)}
        topEdge={() => Math.max(0, document.querySelector("header")?.getBoundingClientRect().bottom ?? 0)}
        initialExpanded={kept?.expanded}
        onExpand={(expanded) => {
          expandedRef.current = expanded;
        }}
        asideClass="top-24"
        keys="Arrow keys move, Enter opens."
      />
    </div>
  );
}
