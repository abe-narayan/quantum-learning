"use client";

import { useEffect } from "react";

/**
 * Keeps the keyboard's tab stops on the formulas that scroll, and only there.
 * Width depends on the window, the text size and which answers are open, so it
 * is measured when it counts: as Tab is pressed, before the browser picks the
 * next stop. Mounted once, in the root layout.
 */
export function ScrollStops() {
  useEffect(() => {
    const update = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      for (const box of document.querySelectorAll<HTMLElement>(".eqx, .math-scroll")) {
        if (box.scrollWidth > box.clientWidth) box.tabIndex = 0;
        else box.removeAttribute("tabindex");
      }
    };
    document.addEventListener("keydown", update, true);
    return () => document.removeEventListener("keydown", update, true);
  }, []);
  return null;
}
