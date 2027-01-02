"use client";

import Link from "next/link";
import type { ListItem } from "@/lib/problems/listContext";
import { useListNext } from "@/lib/problems/useListNext";
import { RenderedMathText } from "./RenderedMathText";
import type { ProblemLink } from "./ProblemRail";

/** Previous and next problem. Where the next one is another lesson's, that
 *  lesson is offered instead. A reader who came from the filtered list moves
 *  along that list. */
export function ProblemPager({
  slug,
  previous,
  next,
  nextLesson,
}: {
  slug: string;
  previous?: ProblemLink;
  next?: ProblemLink;
  nextLesson?: { slug: string; title: string };
}) {
  const list = useListNext(slug);
  const listed = (item: ListItem): ProblemLink => ({
    slug: item.slug,
    title: item.display ?? [{ text: item.title }],
    name: item.display && item.title,
  });
  const link = (label: string, problem: ProblemLink | undefined) =>
    problem
      ? {
          href: `/problems/${problem.slug}`,
          label,
          title: problem.title,
          name: problem.name && `${label}: ${problem.name}`,
        }
      : null;

  const before = list ? list.previous && listed(list.previous) : previous;
  const after = list ? list.next && listed(list.next) : next;
  const links = [
    link("Previous", before),
    list && !list.next
      ? { href: list.listHref, label: "End of your list", title: [{ text: "Back to the list" }], name: undefined }
      : !list && nextLesson
        ? { href: `/lessons/${nextLesson.slug}`, label: "Next lesson", title: [{ text: nextLesson.title }], name: undefined }
        : link("Next", after),
  ];

  return (
    <nav
      aria-label="Previous and next problem"
      className="mt-15 grid grid-cols-2 gap-x-8 max-[700px]:mt-8 max-[700px]:block"
    >
      {links.map((link, index) =>
        link ? (
          <Link
            key={index}
            href={link.href}
            aria-label={link.name}
            className={
              index === 0
                ? "group block no-underline max-[700px]:py-3.5"
                : "group col-start-2 block text-right no-underline max-[700px]:py-3.5 max-[700px]:text-left max-[700px]:not-first:border-t max-[700px]:not-first:border-rule"
            }
          >
            <span className="block text-t1 text-ink-2">{link.label}</span>
            <b className="mt-1 block text-t3 leading-[1.3] text-balance group-hover:underline">
              <RenderedMathText runs={link.title} />
            </b>
          </Link>
        ) : null
      )}
    </nav>
  );
}
