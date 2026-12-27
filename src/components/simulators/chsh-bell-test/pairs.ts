/**
 * Pairs sent one after another from a source of |Φ+⟩. Each side picks one of
 * its two settings on a coin flip and reads +1 or −1. Each result alone is a
 * fair coin, and the two agree with probability (1 + E) / 2.
 */

import { mulberry32 } from "@/lib/random";

/** Setting pairs in the order (a,b), (a,b′), (a′,b), (a′,b′). The last is subtracted in S. */
export const SIGNS = [1, 1, 1, -1] as const;

/** Pairs sent at each position of the time slider: one at a time up to 10, then about 6% more each. */
export const PAIRS_AT: readonly number[] = (() => {
  const list = Array.from({ length: 11 }, (_, i) => i);
  for (let i = 1; i <= 110; i++) list.push(Math.max(list[list.length - 1] + 1, Math.round(10 * 1000 ** (i / 110))));
  return list;
})();

export type Pair = {
  /** 0 for the unprimed setting, 1 for the primed one. */
  alice: 0 | 1;
  bob: 0 | 1;
  results: readonly [1 | -1, 1 | -1];
};

export type Tally = readonly { same: number; different: number }[];

export type Sent = { pairs: number; tally: Tally; last: Pair | null };

/** The counts at every slider position, for the four predicted correlations. */
export function sendPairs(correlations: readonly number[], seed: number): Sent[] {
  const random = mulberry32(seed);
  const tally = correlations.map(() => ({ same: 0, different: 0 }));
  let last: Pair | null = null;
  let sent = 0;
  return PAIRS_AT.map((pairs) => {
    for (; sent < pairs; sent++) {
      const alice = random() < 0.5 ? 0 : 1;
      const bob = random() < 0.5 ? 0 : 1;
      const first = random() < 0.5 ? 1 : -1;
      const k = 2 * alice + bob;
      const same = random() < (1 + correlations[k]) / 2;
      tally[k][same ? "same" : "different"] += 1;
      last = { alice, bob, results: [first, same ? first : first === 1 ? -1 : 1] };
    }
    return { pairs, tally: tally.map((row) => ({ ...row })), last };
  });
}

export type Value = { value: number; error: number };

/**
 * (same − different) / total with its standard error, or null before the first
 * pair. The error is worked out with one more pair of each kind added, so that
 * a few pairs which happen to agree are not printed as certain.
 */
export function correlation({ same, different }: Tally[number]): Value | null {
  const n = same + different;
  if (n === 0) return null;
  const padded = (same - different) / (n + 2);
  return { value: (same - different) / n, error: Math.sqrt((1 - padded * padded) / (n + 2)) };
}

/** S from the counts, or null until every setting pair has been used. */
export function estimateS(tally: Tally): Value | null {
  let value = 0;
  let variance = 0;
  for (const [k, row] of tally.entries()) {
    const e = correlation(row);
    if (!e) return null;
    value += SIGNS[k] * e.value;
    variance += e.error ** 2;
  }
  return { value, error: Math.sqrt(variance) };
}
