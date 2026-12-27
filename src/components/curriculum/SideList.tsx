"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useShownCompleted } from "@/lib/learning/useShownCompleted";
import { cn } from "@/lib/utils";
import { DoneMark } from "./readingPosition";

export type SideItem = {
  /** A page, or "#id" of a section on this one. */
  href: string;
  title: string;
  current?: boolean;
  /** A course's lessons, so it can be checked off. */
  slugs?: string[];
  /** Sections inside this one. */
  sub?: SideItem[];
};

const flatten = (items: SideItem[]) => items.flatMap((item) => [item, ...(item.sub ?? [])]);

/** The section the reader is in: the last one whose top has passed y 160. */
function useSectionInView(items: SideItem[]): string | undefined {
  // The first one from the start, so the rail does not grow after hydration.
  const [inView, setInView] = useState(() => items.find((item) => item.href.startsWith("#"))?.href);

  useEffect(() => {
    const ids = flatten(items)
      .filter((item) => item.href.startsWith("#"))
      .map((item) => item.href.slice(1));
    if (ids.length === 0) return;
    const update = () => {
      let current = ids[0];
      for (const id of ids) {
        if ((document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 160) current = id;
      }
      setInView(`#${current}`);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, [items]);

  return inView;
}

function Items({ items, row }: { items: SideItem[]; row?: string }) {
  const completed = useShownCompleted();
  const inView = useSectionInView(items);
  // The opened list has room for everything. The rail has not, so it shows
  // what is inside the section in view and nowhere else.
  const shown = row
    ? flatten(items)
    : items.flatMap((item) =>
        flatten([item]).some((one) => one.href === inView) ? flatten([item]) : [item]
      );
  const nested = new Set(items.flatMap((item) => item.sub ?? []));
  return shown.map((item) => {
    // A jump within the page is the browser's job; the router adds nothing to it.
    const Anchor = item.href.startsWith("#") ? "a" : Link;
    return (
      <li key={item.href} className={row ? "border-t border-rule" : undefined}>
        <Anchor
          href={item.href}
          aria-current={item.current ? "page" : item.href === inView ? "location" : undefined}
          className={cn(
            row ?? "flex! justify-between gap-2",
            nested.has(item) && (row ? "pl-4" : "pl-8 aria-[current]:pl-[30px]")
          )}
        >
          {item.title}
          {item.slugs?.length && item.slugs.every((slug) => completed.has(slug)) ? (
            <span className="flex h-[1.35em] shrink-0 items-center">
              <DoneMark label=", done" />
            </span>
          ) : null}
        </Anchor>
      </li>
    );
  });
}

/** The list in the left rail, from 1100px up. */
export function SideRail({
  heading,
  items,
  after,
}: {
  heading: string;
  items: SideItem[];
  after?: { href: string; title: string };
}) {
  // Only a list with sections inside sections can outgrow a short screen.
  const long = items.some((item) => item.sub);

  return (
    <div className="rail hidden min-[1100px]:block">
      {/* The footer already has a "Tracks" landmark, so a list of this page's sections is named for that. */}
      {/* top-24 clears the 72px site header. The padding keeps focus rings inside the scroll box. */}
      <nav
        aria-label={items[0]?.href.startsWith("#") ? "On this page" : heading}
        tabIndex={long ? 0 : undefined}
        className={cn(
          "sticky top-24",
          long ? "-mx-1.5 mt-14.5 max-h-[calc(100dvh-6.5rem)] overflow-y-auto p-1.5" : "mt-16"
        )}
      >
        <p className="font-semibold">{heading}</p>
        <ol className="mt-2.5">
          <Items items={items} />
        </ol>
        {after ? (
          <Link href={after.href} className="mt-4 ml-4 inline-block underline">
            {after.title}
          </Link>
        ) : null}
      </nav>
    </div>
  );
}

/** The same list on narrower screens: one ruled row that opens. */
export function SideJump({ summary, action, items }: { summary: string; action: string; items: SideItem[] }) {
  return (
    <details className="mt-6 border-y border-rule font-medium min-[1100px]:hidden">
      <summary className="flex list-none justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
        <span>{summary}</span>
        <span className="underline">{action}</span>
      </summary>
      <ol className="pb-2">
        <Items items={items} row="flex justify-between gap-4 py-2.5 no-underline aria-[current]:font-semibold" />
      </ol>
    </details>
  );
}
