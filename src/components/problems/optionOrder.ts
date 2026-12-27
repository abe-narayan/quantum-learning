/**
 * Deterministic, seeded display order for multiple-choice options.
 *
 * WHY: the authored option order put the correct answer first in the large
 * majority of problems — an exploit a student notices after two or three
 * problems. Shuffling at render time fixes that, but the order must be a
 * pure function of the problem (no Math.random, no per-visit state) so
 * that (a) server render and client hydration agree byte-for-byte, and
 * (b) a student sees the same order every visit, which keeps the problem
 * feeling stable rather than slot-machine-like.
 *
 * Validation is unaffected: submissions carry the option *id*, and
 * `correctOptionId`/`optionFeedback` are keyed by id, never by position.
 */

import { mulberry32 } from "@/lib/random";

/** FNV-1a 32-bit hash — small, well-distributed, dependency-free. */
function fnv1a(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * A new array with `items` in a shuffled order derived entirely from
 * `seedKey` (Fisher-Yates over a seeded PRNG). Same key, same order — on
 * the server, on the client, on every visit. The input array is not
 * mutated.
 */
export function seededShuffle<T>(items: readonly T[], seedKey: string): T[] {
  const shuffled = [...items];
  const random = mulberry32(fnv1a(seedKey));
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
