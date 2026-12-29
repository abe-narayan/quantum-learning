"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { countVisit, STAYS } from "@/lib/visitCounts";

/** A handle, or a picture that turns. */
const DRAGGED = "[role=slider], [role=application], [role=group][tabindex]";
/** The end of a drag, because a page scroll that begins on the picture is cancelled before one. */
const USES = { click: "button, [role=radio]", input: "input, select", pointerup: DRAGGED, keydown: DRAGGED };

/** Counts how long each page stays in view, how far it is read, and the first use of a simulator on it. */
export function CountStay() {
  const path = usePathname();

  useEffect(() => {
    // A page that is still loading has no end to watch yet.
    let end: Element | null = null;
    const reached = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      reached.disconnect();
      countVisit("Reached the end of a lesson");
    });
    const watchEnd = () => {
      if (end) return;
      end = document.querySelector("[data-lesson-end]");
      if (end) reached.observe(end);
    };

    let seconds = 0;
    const clock = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      seconds += 1;
      const stay = STAYS.find(([after]) => after === seconds);
      if (stay) countVisit(stay[1]);
      watchEnd();
    }, 1000);

    const first = new AbortController();
    for (const [type, part] of Object.entries(USES)) {
      const onUse = (event: Event) => {
        const control = event.target instanceof Element ? event.target.closest(part) : null;
        if (!control?.closest("[data-simulator]") || ["Tab", "Shift"].includes((event as KeyboardEvent).key)) return;
        first.abort();
        countVisit("Used a simulator");
      };
      document.addEventListener(type, onUse, { capture: true, signal: first.signal });
    }

    // A screen away from where the page opened: the jump to a section is not reading.
    let from = window.location.hash ? null : 0;
    const scrolled = new AbortController();
    const onScroll = () => {
      from ??= window.scrollY;
      if (Math.abs(window.scrollY - from) < window.innerHeight) return;
      scrolled.abort();
      countVisit("Scrolled past the first screen");
    };
    window.addEventListener("scroll", onScroll, { passive: true, signal: scrolled.signal });

    return () => {
      window.clearInterval(clock);
      first.abort();
      scrolled.abort();
      reached.disconnect();
    };
  }, [path]);

  return null;
}
