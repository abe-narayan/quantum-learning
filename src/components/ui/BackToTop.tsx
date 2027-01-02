"use client";

import { useEffect, useState } from "react";

/** How many screens down before the way back is worth offering. */
const SCREENS = 4;

/** The height of the strip at the foot of the screen that the button takes. */
const STRIP = 64;

/** Whether something marked `data-keep-clear`, such as the answers of a guess
 *  question, reaches into that strip. */
const covers = () =>
  [...document.querySelectorAll("[data-keep-clear]")].some((element) => {
    const { top, bottom } = element.getBoundingClientRect();
    return bottom > window.innerHeight - STRIP && top < window.innerHeight;
  });

/**
 * "Top", bottom right, on phones only, once a long page has been read a few
 * screens down and the reader scrolls back up. Wider screens have the Home key
 * and the bar.
 */
export function BackToTop() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    // Setting the same value again renders nothing, so this is cheap.
    const onScroll = () => {
      const y = window.scrollY;
      if (y < SCREENS * window.innerHeight) setShown(false);
      else if (y !== last) setShown(y < last && !covers());
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!shown) return null;
  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => {
        setShown(false);
        document.getElementById("main-content")?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: "instant" });
      }}
      className="fixed right-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 min-h-11 min-w-14 cursor-pointer rounded-[3px] border border-ink bg-panel px-3 text-t1 font-semibold min-[701px]:hidden print:hidden"
    >
      Top
    </button>
  );
}
