/** The subjects the list can be filtered by. */
export type CurrentQuantumCategory =
  | "algorithms"
  | "hardware milestone"
  | "error correction"
  | "quantum networking"
  | "sensing"
  | "historical experiment"
  | "cryptography";

/** Where a fact in an entry came from. Always a real, checkable source. */
export type CurrentQuantumSource = {
  /** Publisher/outlet name, e.g. "Nature", "Google Quantum AI", "NIST". */
  name: string;
  /** A real, dereferenceable URL for the primary source (paper, press release, blog post). */
  url: string;
};

/**
 * What a link to an entry needs, and the only half that may reach a client
 * bundle (see `metaRegistry.ts`).
 */
export type CurrentQuantumEntryMeta = {
  /** URL-safe unique identifier, e.g. "google-willow-below-threshold-2024". */
  slug: string;
  /** ISO 8601 date (YYYY-MM-DD, or YYYY-MM when only a month is confirmed). */
  date: string;
  title: string;
  category: CurrentQuantumCategory;
  /** A real, existing lesson slug (validated against src/content/lessons/**\/*.mdx). */
  relatedLessonSlug: string;
};

/** The prose and the source. Server-only, in `data.ts`. */
export type CurrentQuantumEntryBody = {
  /** One paragraph in plain words, not copied from the source. */
  summary: string;
  source: CurrentQuantumSource;
  /** Papers behind a `source` that is an announcement. */
  preprints?: CurrentQuantumSource[];
  /** The day it was changed from a source, if on or after `CURRENT_QUANTUM_CHECKED`. */
  updated?: string;
  /** What the result has to do with the linked lesson. */
  whyThisMatters: string;
};

export type CurrentQuantumEntry = CurrentQuantumEntryMeta & CurrentQuantumEntryBody;
