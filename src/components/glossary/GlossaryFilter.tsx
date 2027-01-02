"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { searchHref } from "@/components/search/resultText";
import {
  matchScore,
  matchesAllTokens,
  prepareSearchEntries,
  tokenizeQuery,
  type SearchableEntry,
} from "@/lib/search/match";

type Found = {
  count: number;
  /** No term is named by the query, so these only mention it. */
  mentions: boolean;
};

/*
 * The list is the server's HTML, so this reads the entries out of the page and
 * hides the ones that do not match. No glossary data reaches the browser twice.
 */
const read = new WeakMap<Element, SearchableEntry>();

function entryText(element: Element): SearchableEntry {
  let entry = read.get(element);
  if (!entry) {
    [entry] = prepareSearchEntries([
      {
        type: "term",
        title: element.querySelector("h3")!.textContent!,
        description: element.querySelector("p")!.textContent!,
        href: element.id,
      },
    ]);
    read.set(element, entry);
  }
  return entry;
}

function apply(page: HTMLElement, query: string, track: string): Found | null {
  const entries = [...page.querySelectorAll<HTMLElement>("details[data-p]")];
  const tokens = tokenizeQuery(query);
  const inTrack = entries.filter((element) => !track || element.dataset.p === track);
  const matched = tokens.length ? inTrack.filter((el) => matchesAllTokens(entryText(el), tokens)) : inTrack;
  // Terms the query names; failing any, the ones whose definition holds it.
  const named = tokens.length ? matched.filter((el) => matchScore(entryText(el), tokens) <= 2) : matched;
  const shown = new Set(named.length ? named : matched);
  const filtering = tokens.length > 0 || track !== "";

  for (const element of entries) element.hidden = !shown.has(element);
  for (const section of page.querySelectorAll<HTMLElement>("section[data-letter]")) {
    section.hidden = !section.querySelector("details:not([hidden])");
    const letter = section.dataset.letter!;
    const link = page.querySelector(`[data-to="${letter}"]`);
    if (section.hidden) link?.removeAttribute("href");
    else link?.setAttribute("href", `#glossary-${letter}`);
  }
  page.querySelector<HTMLElement>(".gl-start")!.hidden = filtering;

  return filtering ? { count: shown.size, mentions: tokens.length > 0 && named.length === 0 } : null;
}

function status({ count, mentions }: Found, query: string, track = ""): string {
  if (count === 0) return `No ${track && `${track} `}term matches “${query.trim()}”.`;
  if (mentions) {
    return count === 1 ? "1 definition mentions it." : `${count} definitions mention it.`;
  }
  return count === 1 ? "1 term" : `${count} terms`;
}

/* Keeps the filter in the address, so reload and Back return to the same list. */
function remember(query: string, track: string, hash = "") {
  const params = new URLSearchParams(Object.entries({ q: query, track }).filter(([, value]) => value));
  const search = params.size ? `?${params}` : "";
  // Next's own state goes back in: with `null`, its patched `replaceState` starts
  // a router restore, after which the field stopped taking new text (16.3).
  window.history.replaceState(window.history.state, "", `${window.location.pathname}${search}${hash}`);
}

export function GlossaryFilter({
  fieldId,
  tracks,
}: {
  /** The end of the list links back to the field. */
  fieldId: string;
  tracks: { slug: string; title: string }[];
}) {
  const [query, setQuery] = useState("");
  const [track, setTrack] = useState("");
  const [found, setFound] = useState<Found | null>(null);
  const row = useRef<HTMLDivElement>(null);

  function filter(nextQuery: string, nextTrack: string) {
    setQuery(nextQuery);
    setTrack(nextTrack);
    const find = row.current!;
    setFound(apply(find.parentElement!, nextQuery, nextTrack));
    remember(nextQuery, nextTrack);
    // Under a pinned row (`top` is "auto" elsewhere) a shorter list can leave
    // only the footer in view, so go back to where the results start.
    const gap =
      find.previousElementSibling!.getBoundingClientRect().bottom - parseFloat(getComputedStyle(find).top);
    if (gap < 0) window.scrollBy({ top: gap, behavior: "instant" });
  }

  // A link to `#id` opens its entry, clearing a filter that hides it.
  useEffect(() => {
    const page = row.current!.parentElement!;

    function reveal(id: string) {
      let entry = document.getElementById(id);
      // A second anchor sits just before the entry it names.
      while (entry instanceof HTMLAnchorElement) entry = entry.nextElementSibling as HTMLElement | null;
      if (!(entry instanceof HTMLDetailsElement)) return;
      if (entry.hidden) {
        apply(page, "", "");
        setQuery("");
        setTrack("");
        setFound(null);
        remember("", "", window.location.hash);
      }
      entry.open = true;
      entry.scrollIntoView();
    }
    const fromHash = () => reveal(decodeURIComponent(window.location.hash.slice(1)));
    // A second click on the same link changes no hash. A new hash is left to
    // `hashchange`: scrolling before the browser follows the link makes it save
    // the entry's position as the old one, so Back stays where the link led.
    function onClick(event: MouseEvent) {
      const link = (event.target as Element).closest("a");
      if (link?.hash && link.pathname === window.location.pathname && link.hash === window.location.hash) {
        reveal(link.hash.slice(1));
      }
    }
    // Site search moves focus to the entry it sends the reader to on this page,
    // and a pushed history entry fires no `hashchange`.
    function onFocus(event: FocusEvent) {
      if (event.target instanceof HTMLDetailsElement) event.target.open = true;
    }

    function fromAddress() {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("q") ?? "";
      const options = [...page.querySelectorAll("option")];
      const known = options.find((option) => option.value === params.get("track"))?.value ?? "";
      if (!q && !known) return;
      setQuery(q);
      setTrack(known);
      setFound(apply(page, q, known));
    }

    fromAddress();
    fromHash();
    window.addEventListener("hashchange", fromHash);
    document.addEventListener("click", onClick);
    document.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("hashchange", fromHash);
      document.removeEventListener("click", onClick);
      document.removeEventListener("focusin", onFocus);
    };
  }, []);

  return (
    <div ref={row} className="gl-find">
      <label htmlFor={fieldId}>Find a term</label>
      <input
        id={fieldId}
        name="term"
        type="search"
        autoComplete="off"
        placeholder="Find a term"
        className="field"
        value={query}
        onChange={(event) => filter(event.target.value, track)}
      />
      <select
        aria-label="Track"
        className="field"
        value={track}
        onChange={(event) => filter(query, event.target.value)}
      >
        <option value="">All tracks</option>
        {/* The nav's short names, which fit the closed select on a phone. */}
        {tracks.map(({ slug, title }) => (
          <option key={slug} value={slug}>
            {title.replace("Quantum ", "")}
          </option>
        ))}
      </select>
      <p role="status">
        {found ? status(found, query, tracks.find(({ slug }) => slug === track)?.title) : ""}
      </p>
      {found?.count === 0 ? (
        <p>
          <button type="button" className="btn-text" onClick={() => filter("", "")}>
            Show all terms
          </button>
          {query.trim() ? (
            <Link href={searchHref(query)} className="btn-text min-w-0 [overflow-wrap:anywhere]">
              Search lessons and problems for “{query.trim()}”
            </Link>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}
