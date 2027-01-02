"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { LoadingMark } from "@/components/ui/LoadingMark";

const SLOW_MS = 300;

/**
 * A line under the bar when the page a reader went to is slow to come. It does
 * the work of a `loading.tsx`, which would put its own line first in the HTML
 * and the page after the footer, for search engines and for readers without
 * scripts. A link that carries its own mark (ui/Pending) is only announced.
 */
export function PageWait() {
  const path = usePathname();
  const [wait, setWait] = useState<{ from: string; marked: boolean } | null>(null);
  // The page is there.
  if (wait && wait.from !== path) setWait(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Not at once, so that a page that comes quickly is neither shown nor read
    // out as loading.
    const expect = (coming: boolean, marked = false) => {
      clearTimeout(timer);
      if (coming) timer = setTimeout(() => setWait({ from: path, marked }), SLOW_MS);
      else setWait(null);
    };
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link) return;
      // Next stops the browser's own navigation when it takes a link, and has
      // done so by the time a click gets to the window. A link that opens a
      // dialog in place (ReportLink) stops it too, and no page comes.
      const taken =
        event.defaultPrevented &&
        !link.hasAttribute("aria-haspopup") &&
        link.origin === window.location.origin &&
        link.pathname !== path;
      expect(taken, link.querySelector(".pending-mark, .pending-bar") !== null);
    };
    // A search sent from the field: the one kind of form that leads to a page.
    const onSubmit = (event: SubmitEvent) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || form.getAttribute("role") !== "search") return;
      expect(event.defaultPrevented && new URL(form.action).pathname !== path);
    };
    // Back and Forward change the address first and the page when it is there.
    const onPop = () => expect(window.location.pathname !== path);
    window.addEventListener("click", onClick);
    window.addEventListener("submit", onSubmit);
    window.addEventListener("popstate", onPop);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("click", onClick);
      window.removeEventListener("submit", onSubmit);
      window.removeEventListener("popstate", onPop);
    };
  }, [path]);

  return (
    // Always there: a screen reader reads out what changes inside a status region.
    <div
      role="status"
      // In a short window the bar scrolls away, so there the line holds to the window.
      className={
        !wait || wait.marked
          ? "sr-only"
          : "absolute inset-x-0 top-full border-y border-rule bg-page py-2.5 text-t1 [@media(max-height:500px)]:fixed [@media(max-height:500px)]:top-0"
      }
    >
      {wait ? (
        <p className={wait.marked ? undefined : "wrap flex items-center gap-x-3"}>
          <LoadingMark small />
          Loading the page…
        </p>
      ) : null}
    </div>
  );
}
