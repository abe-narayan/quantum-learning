import { describe, expect, it } from "vitest";
import { getProblem } from "../../registry";
import type { NumericProblem } from "../../types";

/** Recomputes every numeric answer of chunk fault-tolerance-frontiers-1 without the problems' own helpers. */

function expectStored(slug: string, computed: number) {
  const problem = getProblem(slug) as NumericProblem | undefined;
  expect(problem, slug).toBeDefined();
  const { value, tolerance = 0, toleranceType } = problem!.answer;
  const allowed = toleranceType === "relative" ? tolerance * Math.abs(value) : tolerance;
  expect(Math.abs(computed - value)).toBeLessThanOrEqual(allowed + 1e-12);
}

const popcountParity = (v: number) => {
  let p = 0;
  for (let x = v; x > 0; x >>>= 1) p ^= x & 1;
  return p;
};

/** Unrotated distance-d patch on a (2d-1) x (2d-1) grid: data on x+y even, checks on x+y odd (bit masks). */
function patch(d: number) {
  const size = 2 * d - 1;
  const data: string[] = [];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if ((x + y) % 2 === 0) data.push(`${x},${y}`);
  const xChecks: bigint[] = [];
  const zChecks: bigint[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if ((x + y) % 2 === 0) continue;
      let mask = 0n;
      for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        const i = data.indexOf(`${a},${b}`);
        if (i >= 0) mask |= 1n << BigInt(i);
      }
      (x % 2 === 0 ? xChecks : zChecks).push(mask);
    }
  }
  return { n: data.length, xChecks, zChecks };
}

/** Rank over GF(2) by XOR elimination. */
function rank(rows: bigint[]) {
  const basis: bigint[] = [];
  for (let row of rows) {
    for (const b of basis) if ((row ^ b) < row) row ^= b;
    if (row) basis.push(row);
  }
  return basis.length;
}

describe("oracle: fault-tolerance-frontiers-1 numeric problems", () => {
  // Independent generators = rank(H_X) + rank(H_Z) over GF(2), lattice built from coordinates.
  it("surface-code-generator-count-at-distance-5", () => {
    const { n, xChecks, zChecks } = patch(5);
    const generators = rank(xChecks) + rank(zChecks);
    expect(n - generators).toBe(1);
    expectStored("surface-code-generator-count-at-distance-5", generators);
  });

  // d_X = min |v| over all supports with H_Z v = 0 and v outside the row space of H_X.
  it("surface-code-logical-string-minimum-weight", () => {
    const { n, xChecks, zChecks } = patch(3);
    let group = [0];
    for (const g of xChecks.map(Number)) group = [...new Set([...group, ...group.map((h) => h ^ g)])];
    const stabilizers = new Set(group);
    let best = Infinity;
    for (let v = 1; v < 1 << n; v++) {
      if (stabilizers.has(v) || zChecks.some((z) => popcountParity(v & Number(z)))) continue;
      const weight = v.toString(2).split("1").length - 1;
      best = Math.min(best, weight);
    }
    expectStored("surface-code-logical-string-minimum-weight", best);
  });

  // Minimum over all perfect matchings (with a boundary) of Manhattan distances; boundary cost min(col+1, 3-col).
  it("decoding-mwpm-four-defect-matching-weight", () => {
    const defects = [[0, 1], [1, 1], [1, 2], [2, 2]];
    const boundary = ([, col]: number[]) => Math.min(col + 1, 3 - col);
    const best = (rest: number[][]): number => {
      if (rest.length === 0) return 0;
      const [first, ...others] = rest;
      let min = boundary(first) + best(others);
      others.forEach((other, i) => {
        const distance = Math.abs(first[0] - other[0]) + Math.abs(first[1] - other[1]);
        min = Math.min(min, distance + best(others.filter((_, j) => j !== i)));
      });
      return min;
    };
    expectStored("decoding-mwpm-four-defect-matching-weight", best(defects));
  });

  // Leading order p_L ~ r^k, with k found by brute force: the lightest error that defeats a minimum-weight
  // decoder on a distance-d chain code (the correction is the lighter of the error and its complement).
  it("decoding-threshold-scaling-ratio", () => {
    const fewestFatal = (d: number) => {
      let best = Infinity;
      for (let error = 0; error < 1 << d; error++) {
        const weight = error.toString(2).split("1").length - 1;
        if (d - weight < weight) best = Math.min(best, weight);
      }
      return best;
    };
    expectStored("decoding-threshold-scaling-ratio", 0.5 ** (fewestFatal(9) - fewestFatal(5)));
  });

  // State-vector check: ZZ(C,A), XX(A,T), Z(A) plus Pauli fixes is CNOT in all 8 branches; count the two-patch steps.
  it("lattice-surgery-cnot-merge-count", () => {
    // Basis index bits: C = 4, A = 2, T = 1. A Pauli is (xMask, zMask); all used here are real.
    const pauli = (v: number[], xMask: number, zMask: number) => {
      const out = new Array<number>(8).fill(0);
      v.forEach((amp, i) => {
        out[i ^ xMask] = popcountParity(i & zMask) ? -amp : amp;
      });
      return out;
    };
    const steps = [
      { xMask: 0, zMask: 0b110 },
      { xMask: 0b011, zMask: 0 },
      { xMask: 0, zMask: 0b010 },
    ];
    const control = [0.6, 0.8];
    const target = [0.28, -0.96];
    const input = Array.from({ length: 8 }, (_, i) => control[(i >> 2) & 1] * Math.SQRT1_2 * target[i & 1]);

    for (let branch = 0; branch < 8; branch++) {
      const m = [0, 1, 2].map((k) => ((branch >> k) & 1 ? -1 : 1));
      let v = input;
      steps.forEach((step, k) => {
        const applied = pauli(v, step.xMask, step.zMask);
        v = v.map((amp, i) => (amp + m[k] * applied[i]) / 2);
      });
      if (m[1] === -1) v = pauli(v, 0, 0b100);
      if (m[0] * m[2] === -1) v = pauli(v, 0b001, 0);

      const a = m[2] === 1 ? 0 : 1;
      const out = [0, 1, 2, 3].map((j) => v[((j >> 1) << 2) | (a << 1) | (j & 1)]);
      const want = [0, 1, 2, 3].map((j) => control[j >> 1] * target[(j & 1) ^ (j >> 1)]);
      const dot = (x: number[], y: number[]) => x.reduce((sum, xi, i) => sum + xi * y[i], 0);
      expect(Math.abs(dot(out, want)) / Math.sqrt(dot(out, out) * dot(want, want))).toBeCloseTo(1, 12);
    }

    const patchesTouched = (mask: number) => mask.toString(2).split("1").length - 1;
    const twoPatchSteps = steps.filter((s) => patchesTouched(s.xMask | s.zMask) === 2).length;
    expectStored("lattice-surgery-cnot-merge-count", twoPatchSteps);
  });
});
