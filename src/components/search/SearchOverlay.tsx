"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Wordmark } from "@/components/layout/Wordmark";
import { SEARCH_DIALOG_ID } from "@/lib/search/ids";
import { cn } from "@/lib/utils";
import { Announce } from "./Announce";
import { COLUMN_PAD, FIELD, STATUS_LINE } from "./classes";
import { focusDestination } from "./focusDestination";
import { focusFirstStop, SearchResults } from "./SearchResults";
import { useResults } from "./useResults";
import { useSearch } from "./useSearch";

/*
 * Search over the whole screen, from the bar or Ctrl K. The results are drawn
 * by `SearchResults`, which /search shares; this file is the dialog.
 */

type SearchOverlayProps = {
  onClose: () => void;
  triggerRef: RefObject<HTMLElement | null>;
  /** The result that was taken, `null` until one is. */
  destinationRef: RefObject<string | null>;
};

export function SearchOverlay({ onClose, triggerRef, destinationRef }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [exact, setExact] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const search = useSearch(true);
  const results = useResults(search, query, exact);

  function follow(href: string) {
    destinationRef.current = href;
    onClose();
  }

  function changeQuery(next: string) {
    setQuery(next);
    setExact(false);
    dialogRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }

  // Focus the field on open, lock the page behind, and give focus back.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const trigger = triggerRef.current;
    return () => {
      document.body.style.overflow = previousOverflow;
      const destination = destinationRef.current;
      // Closed without a result: back to where the reader was, else to the button.
      if (destination === null) {
        const kept = before && before !== document.body && before.getClientRects().length > 0;
        (kept ? before : trigger)?.focus({ preventScroll: true });
      }
      // Already on that page. Any other is not here yet, and `SearchTrigger`
      // moves focus when it arrives.
      else if (destination.split("#")[0] === window.location.pathname) focusDestination(destinationRef);
    };
  }, [triggerRef, destinationRef]);

  // Escape closes, and Tab stays inside the dialog.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      // Some controls are hidden at one width or the other.
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input")
      ).filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusFirstStop(bodyRef.current);
    } else if (event.key === "Enter") {
      // A press on the first result, so that layout/PageWait sees it too.
      const first = bodyRef.current?.querySelector<HTMLAnchorElement>("section[data-kind] a[data-search-stop]");
      if (first) {
        event.preventDefault();
        first.click();
      }
    }
  }

  const closeButton = (className: string) => (
    <button type="button" onClick={onClose} className={cn("h-11 min-w-11 rounded-[3px] text-t2", className)}>
      Close
    </button>
  );

  return createPortal(
    <div
      ref={dialogRef}
      id={SEARCH_DIALOG_ID}
      role="dialog"
      aria-modal="true"
      aria-label="Search StudyQuantum"
      className="fixed inset-0 z-[100] scroll-pt-[7.25rem] overflow-y-auto overscroll-contain bg-page text-ink [scrollbar-gutter:stable] lg:scroll-pt-[13rem]"
    >
      <div ref={headRef} className="sticky top-0 z-10 border-b border-rule bg-page">
        <div className="hidden border-b border-rule lg:block">
          <div className="wrap flex h-[4.5rem] items-center justify-between">
            <Link href="/" prefetch={false} onClick={() => follow("/")} className="flex min-h-11 items-center no-underline">
              <Wordmark />
            </Link>
            {closeButton("-mr-1.5 px-1.5 hover:underline")}
          </div>
        </div>
        <div className="wrap">
          <div className={cn("flex items-center gap-2 pt-4 lg:pt-5", COLUMN_PAD)}>
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => changeQuery(event.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Search a word or a lesson"
              aria-label="Search"
              autoComplete="off"
              spellCheck={false}
              className={FIELD}
            />
            {closeButton("-mr-1.5 h-13 font-medium underline underline-offset-4 lg:hidden")}
          </div>
          <p className={cn(STATUS_LINE, COLUMN_PAD)}>
            {results.line}
          </p>
          <Announce text={results.spoken} />
        </div>
      </div>

      <SearchResults
        {...results}
        query={query}
        search={search}
        bodyRef={bodyRef}
        fieldRef={inputRef}
        onQuery={changeQuery}
        onExact={() => setExact(true)}
        onFollow={follow}
        scroller={dialogRef}
        topEdge={() => headRef.current?.getBoundingClientRect().bottom ?? 0}
        asideClass="top-[14.625rem]"
        keys="Arrow keys move, Enter opens, Escape closes."
      />
    </div>,
    document.body
  );
}
