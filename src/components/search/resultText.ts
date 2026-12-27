/**
 * The words and small rules shared by the three places that list results: the
 * overlay, the results page and the field on the homepage. Plain functions,
 * with type imports and pillar names only, so that it costs a page nothing.
 */
import { PILLAR_VISUALS } from "@/lib/design/pillars";
import type { SearchEntry, SearchEntryType } from "@/lib/search/types";
import type { Ranked } from "./engine";

/** Each kind's heading, its name for one result, and its noun for "Show all 96
 *  glossary terms", which a screen reader hears without the heading. */
export const KINDS: Record<SearchEntryType, { label: string; one: string; noun: string }> = {
  term: { label: "Glossary", one: "Glossary", noun: "glossary terms" },
  lesson: { label: "Lessons", one: "Lesson", noun: "lessons" },
  problem: { label: "Problems", one: "Problem", noun: "problems" },
  simulator: { label: "Simulators", one: "Simulator", noun: "simulators" },
  course: { label: "Courses", one: "Course", noun: "courses" },
  track: { label: "Tracks", one: "Track", noun: "tracks" },
  page: { label: "Pages", one: "Page", noun: "pages" },
  current: { label: "Current Quantum", one: "Current Quantum", noun: "Current Quantum entries" },
};

/** The results page for a query, or the bare page for none. */
export function searchHref(query: string, exact = false): string {
  const asked = query.trim();
  return asked ? `/search?q=${encodeURIComponent(asked)}${exact ? "&exact=1" : ""}` : "/search";
}

/** For the short list under the field: the first results in page order, at
 *  most two of a kind while other kinds have something, so that one long
 *  glossary group does not fill it. */
export function firstResults(groups: Ranked["groups"], count: number): SearchEntry[] {
  const taken = new Set<SearchEntry>();
  for (const perKind of [2, Infinity]) {
    for (const group of groups) {
      for (const { entry } of group.matches.slice(0, perKind)) {
        if (taken.size < count) taken.add(entry);
      }
    }
  }
  // Back into page order, which the second round may have left.
  return groups.flatMap((group) => group.matches.flatMap((match) => (taken.has(match.entry) ? [match.entry] : [])));
}

export function totalOf(groups: Ranked["groups"]): number {
  return groups.reduce((sum, group) => sum + group.matches.length, 0);
}

export const resultCount = (count: number) => `${count} result${count === 1 ? "" : "s"}`;

export type IndexStatus = "loading" | "ready" | "error";

/** The line under the field. Empty until something is typed. */
export function statusText(query: string, status: IndexStatus, ranked: Ranked | null): string {
  if (!query.trim()) return "";
  if (status === "error") return "The search index didn’t load.";
  if (!ranked) return "Loading the search index";
  const total = totalOf(ranked.groups);
  return total > 0
    ? `${resultCount(total)} for “${ranked.interpretedAs ?? query.trim()}”`
    : `No results for “${query.trim()}”`;
}

const quoted = (words: string[]) => {
  const marked = words.map((word) => `“${word}”`);
  return marked.length < 2 ? marked.join("") : `${marked.slice(0, -1).join(", ")} or ${marked.at(-1)}`;
};

/** What the reader is told when the results answer something other than what
 *  was typed. `null` when they answer it as it stands. */
export function noticeText(ranked: Ranked, readings: [string, string][]): string | null {
  if (ranked.groups.length === 0) return null;
  const said = readings.map(([typed, as]) => `“${typed}” was read as “${as}”.`);
  if (ranked.how === "corrected" && said.length === 0) said.push(`Showing results for “${ranked.interpretedAs}”.`);
  if (ranked.how === "partial") {
    said.push(
      ranked.missing.length > 0
        ? `No page has all of these words. The first results don’t have ${quoted(ranked.missing)}.`
        : "No page has all of these words. These have some of them.",
    );
  }
  return said.join(" ") || null;
}

/** A problem's indexed description is "Type problem · Level · tags"; the row
 *  shows the first two. */
export function summary(entry: SearchEntry): string {
  if (entry.type !== "problem") return entry.description;
  const [kind, level] = entry.description.split(" · ");
  return level ? `${kind}, ${level.toLowerCase()} level` : kind;
}

/** Track, then course. Never joined by a comma: course names contain commas. */
export function where(entry: SearchEntry): string[] {
  // A track's pillar is its own title.
  const track = entry.pillar && entry.type !== "track" ? PILLAR_VISUALS[entry.pillar].short : undefined;
  return [track, entry.course].filter((part): part is string => Boolean(part));
}

const SNIPPET_CHARS = 90;

/** What a result is described by, after its name: where it sits and the start
 *  of its line. The row shows one line, so a whole definition is not read out. */
export function described(entry: SearchEntry): string {
  const text = summary(entry);
  const snippet =
    text.length > SNIPPET_CHARS ? `${text.slice(0, text.lastIndexOf(" ", SNIPPET_CHARS))}…` : text;
  return [...where(entry), snippet].join(". ");
}
