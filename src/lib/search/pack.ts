/**
 * The stored form of `public/search-index.json`. Every reader who opens search
 * downloads the whole file, so it holds nothing that can be worked out again:
 * entries are grouped by kind, an href keeps only what follows its kind's
 * prefix, and the lessons and problems of a course share one row for its title
 * and track.
 *
 * `packIndex.ts` writes it. Only type imports here: the index generator loads
 * this under plain Node.
 */
import type { Pillar } from "@/lib/content/types";
import type { SearchEntry, SearchEntryType } from "./types";

export const HREF_PREFIX: Record<SearchEntryType, string> = {
  term: "/glossary#",
  lesson: "/lessons/",
  problem: "/problems/",
  simulator: "/simulators/",
  course: "/courses/",
  track: "/",
  page: "/",
  current: "/current-quantum#",
};

export type PackedEntry = {
  /** title */
  t: string;
  /** description */
  d: string;
  /** href, after the kind's prefix */
  h: string;
  /** index into `courses`, for the course the entry belongs to */
  c?: number;
  /** pillar, where there is no course */
  p?: Pillar;
  /** descriptionHtml */
  m?: string;
  /** keywords */
  k?: string;
  /** linkCount, left out when zero */
  n?: number;
  /** alsoKnownAs */
  a?: string[];
  /** level, left out when zero */
  l?: number;
};

export type PackedIndex = {
  courses: [title: string, pillar: Pillar][];
  entries: Partial<Record<SearchEntryType, PackedEntry[]>>;
};

export function unpackIndex({ courses, entries }: PackedIndex): SearchEntry[] {
  return (Object.entries(entries) as [SearchEntryType, PackedEntry[]][]).flatMap(([type, rows]) =>
    rows.map(({ t, d, h, c, p, m, k, n, a, l }) => {
      const entry: SearchEntry = { type, title: t, description: d, href: HREF_PREFIX[type] + h };
      if (c !== undefined) [entry.course, entry.pillar] = courses[c];
      if (p) entry.pillar = p;
      if (m) entry.descriptionHtml = m;
      if (k) entry.keywords = k;
      if (n) entry.linkCount = n;
      if (a) entry.alsoKnownAs = a;
      if (l) entry.level = l;
      return entry;
    })
  );
}
