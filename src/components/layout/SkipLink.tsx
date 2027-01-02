"use client";

/**
 * The first Tab stop of every page. It leads to `<main>`, or to the page's
 * `data-main-column` where a side list stands before it, so that the reader
 * does not tab through that list.
 */
export function SkipLink() {
  return (
    // Above the nav (z-50), or the nav paints over it when focused.
    <a
      href="#main-content"
      className="btn sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-60 focus:px-5 focus:py-4"
      onClick={(event) => {
        const column = document.querySelector<HTMLElement>("[data-main-column]");
        if (!column) return;
        event.preventDefault();
        column.focus();
      }}
    >
      Skip to content
    </a>
  );
}
