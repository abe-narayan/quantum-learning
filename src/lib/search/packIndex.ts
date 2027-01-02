/** The writing half of `pack.ts`, for the index generator and the tests. Apart
 *  from it, because the search box only ever unpacks. */
import { HREF_PREFIX, titleSlug, type PackedEntry, type PackedIndex } from "./pack";
import type { SearchEntry } from "./types";

export function packIndex(index: SearchEntry[]): PackedIndex {
  const packed: PackedIndex = { courses: [], entries: {} };
  for (const entry of index) {
    const prefix = HREF_PREFIX[entry.type];
    if (!entry.href.startsWith(prefix)) throw new Error(`${entry.type} entry at ${entry.href}, not under ${prefix}`);

    const path = entry.href.slice(prefix.length);
    let folder = "";
    const row: PackedEntry = { t: entry.title, d: entry.description };
    if (entry.course !== undefined && entry.pillar !== undefined) {
      let course = packed.courses.findIndex(([title, pillar]) => title === entry.course && pillar === entry.pillar);
      if (course === -1) course = packed.courses.push([entry.course, entry.pillar]) - 1;
      row.c = course;
      if (entry.type === "lesson") folder = packed.courses[course][2] ??= path.slice(0, path.lastIndexOf("/") + 1);
    } else if (entry.pillar) {
      row.p = entry.pillar;
    }
    if (folder + titleSlug(entry.title) !== path) row.h = path;
    if (entry.descriptionHtml) row.m = entry.descriptionHtml;
    if (entry.keywords) row.k = entry.keywords;
    if (entry.linkCount) row.n = entry.linkCount;
    if (entry.alsoKnownAs) row.a = entry.alsoKnownAs;
    if (entry.level) row.l = entry.level;
    (packed.entries[entry.type] ??= []).push(row);
  }
  return packed;
}
