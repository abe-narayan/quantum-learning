"use client";

import { useEffect } from "react";
import { recordVisit, type Section } from "@/lib/learning/recent";

function save(slug: string, section?: Section) {
  try {
    recordVisit(window.localStorage, slug, Date.now(), section);
  } catch {
    // Blocked or full storage: there is nothing to come back to, and nothing to say.
  }
}

/** Notes that this lesson was opened, and then which `##` section the reader
 *  is in. It never moves the page. */
export function ReadingPlace({ slug, containerId }: { slug: string; containerId: string }) {
  useEffect(() => {
    save(slug);
    let timer: number | undefined;
    let last = "";
    const read = () => {
      let current: HTMLElement | undefined;
      for (const heading of document.querySelectorAll<HTMLElement>(`#${containerId} > h2[id]`)) {
        if (heading.getBoundingClientRect().top > window.innerHeight * 0.3) break;
        current = heading;
      }
      // Above the first heading the earlier visit's section stands.
      if (!current || current.id === last) return;
      last = current.id;
      // `SectionLinks` names a heading before it adds its button to it.
      const title = current.getAttribute("aria-label") ?? current.textContent?.trim() ?? "";
      save(slug, { id: current.id, title });
    };
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(read, 300);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", schedule);
    };
  }, [slug, containerId]);

  return null;
}
