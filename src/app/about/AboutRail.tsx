"use client";

import { useActiveHeading } from "@/components/lessons/TableOfContents";

/** The "On this page" rail, from 1100px up, with the section being read marked. */
export function AboutRail({ entries }: { entries: { id: string; text: string }[] }) {
  // Before the reader reaches the first heading, they are in the first section.
  const activeId = useActiveHeading(entries) ?? entries[0].id;

  return (
    <nav
      aria-label="On this page"
      className="rail sticky top-24 row-start-2 mt-(--gap-section) self-start max-[1099px]:hidden"
    >
      <p className="mb-2.5 font-semibold">On this page</p>
      <ol>
        {entries.map(({ id, text }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={activeId === id ? "location" : undefined}>
              {text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
