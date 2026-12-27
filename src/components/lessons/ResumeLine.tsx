"use client";

import { useEffect, useState } from "react";
import { parseRecent, RECENT_KEY, type Section } from "@/lib/learning/recent";

/**
 * "Continue at: <section>", when the reader comes back to a lesson they left
 * part way (`ReadingPlace` records where). A link only: the page never scrolls
 * by itself, and Back already returns to where the reader was.
 */
export function ResumeLine({ slug }: { slug: string }) {
  const [offer, setOffer] = useState<Section | null>(null);

  useEffect(() => {
    if (window.location.hash) return;
    // Read now, once: the record moves on as soon as this visit scrolls.
    let section: Section | undefined;
    try {
      section = parseRecent(window.localStorage.getItem(RECENT_KEY)).find((visit) => visit.slug === slug)?.section;
    } catch {
      // Storage is blocked outright.
    }
    if (!section) return;
    // A heading that has since been renamed is not offered.
    const frame = requestAnimationFrame(() => setOffer(document.getElementById(section.id) ? section : null));
    return () => cancelAnimationFrame(frame);
  }, [slug]);

  if (!offer) return null;
  return (
    <p className="mt-1 text-t1 print:hidden">
      Continue at:{" "}
      <a href={`#${offer.id}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
        {offer.title}
      </a>
    </p>
  );
}
