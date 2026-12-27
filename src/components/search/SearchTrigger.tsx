"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { focusDestination } from "./focusDestination";
import { PAGE_FIELD_ID } from "./PageField";
import { SEARCH_DIALOG_ID } from "@/lib/search/ids";
import { cn } from "@/lib/utils";

type SearchOverlayComponent = typeof import("./SearchOverlay").SearchOverlay;

// The bar's mark for the current page. The button is 44px in a bar of 60 or 72.
const CURRENT =
  "aria-[current]:relative aria-[current]:font-semibold aria-[current]:after:absolute aria-[current]:after:inset-x-1.5 aria-[current]:after:-bottom-2 aria-[current]:after:h-[3px] aria-[current]:after:bg-ink min-[701px]:aria-[current]:after:-bottom-3.5";

/** The "Search" button in the bar, and Ctrl K (Cmd K on a Mac) from anywhere. */
export function SearchTrigger({ className, onOpen }: { className?: string; onOpen?: () => void }) {
  const [open, setOpen] = useState(false);
  const [SearchOverlay, setSearchOverlay] = useState<SearchOverlayComponent | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const destinationRef = useRef<string | null>(null);
  const pathname = usePathname();
  const [openedOn, setOpenedOn] = useState(pathname);
  const onSearchPage = pathname === "/search";

  // The bar is on every page, so the search page is fetched apart from it: once
  // the browser is idle, or sooner when the pointer or focus reaches the button.
  // It is kept in state, not in `React.lazy`, so that a press on a loaded one
  // draws and focuses the field in the same event, which iOS needs to open its
  // keyboard. If the fetch fails, the next press tries again.
  const load = useCallback(() => {
    import("./SearchOverlay").then(
      (module) => setSearchOverlay(() => module.SearchOverlay),
      () => setOpen(false),
    );
  }, []);

  useEffect(() => {
    // Older Safari has no requestIdleCallback.
    if (typeof window.requestIdleCallback !== "function") {
      const timer = setTimeout(load, 2000);
      return () => clearTimeout(timer);
    }
    const idle = window.requestIdleCallback(load, { timeout: 5000 });
    return () => window.cancelIdleCallback(idle);
  }, [load]);

  // Back and forward must not leave the dialog over a different page.
  if (openedOn !== pathname) {
    setOpenedOn(pathname);
    setOpen(false);
  }

  // A result on another page: focus it once that page is showing.
  useEffect(() => {
    if (destinationRef.current?.split("#")[0] === pathname) focusDestination(destinationRef);
  }, [pathname]);

  const openSearch = useCallback(() => {
    // At once: an open menu holds the page behind it inert.
    flushSync(() => onOpen?.());
    // The search page has its own field, with the words already in it.
    if (onSearchPage) {
      const field = document.getElementById(PAGE_FIELD_ID) as HTMLInputElement | null;
      window.scrollTo({ top: 0, behavior: "instant" });
      field?.focus({ preventScroll: true });
      field?.select();
      return;
    }
    load();
    setOpen(true);
  }, [onOpen, load, onSearchPage]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      openSearch();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [openSearch]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onPointerEnter={load}
        onFocus={load}
        onClick={openSearch}
        aria-current={onSearchPage ? "page" : undefined}
        aria-haspopup={onSearchPage ? undefined : "dialog"}
        aria-expanded={onSearchPage ? undefined : open}
        aria-controls={open && SearchOverlay ? SEARCH_DIALOG_ID : undefined}
        aria-keyshortcuts="Control+K Meta+K"
        className={cn(className, CURRENT)}
      >
        Search
      </button>
      {open && SearchOverlay ? (
        <SearchOverlay onClose={() => setOpen(false)} triggerRef={triggerRef} destinationRef={destinationRef} />
      ) : null}
    </>
  );
}
