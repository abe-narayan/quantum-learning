/**
 * The filtered list a reader opened a problem from, so "Next problem" can
 * continue down that list instead of jumping to the lesson's neighbour.
 *
 * Kept in `sessionStorage`: it belongs to this tab's visit, and the problem
 * page has no problem registry to rebuild the list from.
 */
import type { MathRuns } from "@/components/problems/mathRuns";

/** `display` is the typeset title, where that differs from `title`. */
export type ListItem = { slug: string; title: string; display?: MathRuns };

export type ListContext = {
  /** The list's query string, for the way back to it. */
  query: string;
  items: ListItem[];
  /** Problems reached from the list. A problem opened any other way (a lesson
   *  link, search) is not in it and keeps its usual next step. */
  trail: string[];
};

export const LIST_CONTEXT_KEY = "studyquantum:problem-list";

export function listContextFrom(items: readonly ListItem[], openedSlug: string, query: string): ListContext {
  return { query, items: items.map(({ slug, title, display }) => ({ slug, title, display })), trail: [openedSlug] };
}

export function parseListContext(raw: string | null): ListContext | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<ListContext> | null;
    if (
      !value ||
      typeof value.query !== "string" ||
      !Array.isArray(value.trail) ||
      !Array.isArray(value.items) ||
      !value.items.every((item) => typeof item?.slug === "string" && typeof item.title === "string")
    ) {
      return null;
    }
    return { query: value.query, items: value.items, trail: value.trail };
  } catch {
    return null;
  }
}

/** `null` when `slug` was not reached from the list. `previous` is undefined at
 *  the start of it and `next` at the end. */
export function nextFromList(
  context: ListContext | null,
  slug: string
): { previous: ListItem | undefined; next: ListItem | undefined; listHref: string } | null {
  if (!context || !context.trail.includes(slug)) return null;
  const index = context.items.findIndex((item) => item.slug === slug);
  if (index === -1) return null;
  return { previous: context.items[index - 1], next: context.items[index + 1], listHref: `/problems${context.query}` };
}

export function slugFromProblemHref(href: string | null): string | null {
  return /^\/problems\/([^/?#]+)$/.exec(href ?? "")?.[1] ?? null;
}

/** Storage can be blocked or full; the list is then simply not remembered. */
export function saveListContext(context: ListContext): void {
  try {
    window.sessionStorage.setItem(LIST_CONTEXT_KEY, JSON.stringify(context));
  } catch {
    // "Next problem" falls back to the lesson order.
  }
}

export function readStoredListContext(): string | null {
  try {
    return window.sessionStorage.getItem(LIST_CONTEXT_KEY);
  } catch {
    return null;
  }
}
