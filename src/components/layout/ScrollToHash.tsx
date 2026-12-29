"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Next goes to the `#` of a link once, when the new page is put on the screen.
 * A lesson that is still loading has no such place then, and the reader was left
 * as far down as the last page stood. This goes there when it appears.
 */
export function ScrollToHash() {
  const path = usePathname();

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id || document.getElementById(id)) return;
    const watch = new MutationObserver(() => {
      const place = document.getElementById(id);
      if (!place) return;
      stop();
      place.scrollIntoView();
    });
    const timer = setTimeout(() => stop(), 10_000);
    const stop = () => {
      watch.disconnect();
      clearTimeout(timer);
    };
    watch.observe(document.body, { childList: true, subtree: true });
    return stop;
  }, [path]);

  return null;
}
