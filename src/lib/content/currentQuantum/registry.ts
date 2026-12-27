/**
 * Full Current Quantum entries, meta joined to prose. SERVER-ONLY, because it
 * imports `data.ts`; client components use `metaRegistry.ts`.
 */
import { CURRENT_QUANTUM_BODIES } from "./data";
import { getAllCurrentQuantumMeta } from "./metaRegistry";
import type {
  CurrentQuantumEntry,
  CurrentQuantumEntryBody,
  CurrentQuantumEntryMeta,
} from "./types";

export type { CurrentQuantumCategory } from "./types";

/** The day the entries were last checked against their sources. */
export const CURRENT_QUANTUM_CHECKED = "2026-12-27";

// Widened to a string index only because `CurrentQuantumEntryMeta.slug` is
// the public `string` type rather than the literal slug union. The lookup
// below is total by construction: `CURRENT_QUANTUM_BODIES` is typed
// `Record<CurrentQuantumSlug, ...>` over exactly the slugs in
// `CURRENT_QUANTUM_META`, so a missing body is a compile error in `data.ts`
// long before it could be an `undefined` here.
const BODIES: Record<string, CurrentQuantumEntryBody> = CURRENT_QUANTUM_BODIES;

function joinEntry(meta: CurrentQuantumEntryMeta): CurrentQuantumEntry {
  return { ...meta, ...BODIES[meta.slug] };
}

/**
 * All "Current Quantum" entries, newest first.
 *
 * Ordering is not decided here: it comes from `getAllCurrentQuantumMeta()`,
 * so the full-entry list and the meta-only list a client surface sees can
 * never disagree about what "newest" means.
 */
export function getAllCurrentQuantumEntries(): CurrentQuantumEntry[] {
  return getAllCurrentQuantumMeta().map(joinEntry);
}

/** Every entry that links back to a given lesson slug, for the list under a lesson. */
export function getEntriesForLesson(lessonSlug: string): CurrentQuantumEntry[] {
  return getAllCurrentQuantumEntries().filter((entry) => entry.relatedLessonSlug === lessonSlug);
}
