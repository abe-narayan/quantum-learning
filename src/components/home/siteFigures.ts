import { buildSearchIndex } from "@/lib/search";

/**
 * How many simulators the site has, derived rather than typed: the number of
 * simulator entries in the search index, which has one per entry of the
 * registry in `src/lib/simulators.ts`. The empty inputs are the content kinds
 * the index is built from, so no content registry is read here.
 *
 * Server-only: nothing here may cross the client boundary. See
 * `src/lib/design/__tests__/clientBoundary.test.ts`.
 */
export const SIMULATOR_COUNT = buildSearchIndex([], [], [], []).filter(
  (entry) => entry.type === "simulator"
).length;
