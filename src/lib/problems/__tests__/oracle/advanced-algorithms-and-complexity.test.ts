/**
 * Oracle for the numeric problems of Quantum Algorithms, Complexity and
 * Simulation at Scale. Every answer is recomputed here with plain arithmetic
 * or a small explicit matrix calculation, without the src/lib/quantum helpers,
 * and compared within the problem's own tolerance.
 */
import { describe, expect, it } from "vitest";
import { getAllProblems, getProblem } from "../../registry";
import type { NumericProblem } from "../../types";

function numeric(slug: string): NumericProblem {
  const problem = getProblem(slug);
  if (!problem || problem.answer.type !== "numeric") throw new Error(`no numeric problem ${slug}`);
  return problem as NumericProblem;
}

function expectAnswer(slug: string, computed: number) {
  const { value, tolerance, toleranceType } = numeric(slug).answer;
  const allowed = toleranceType === "relative" ? Math.abs(value) * tolerance : tolerance;
  expect(Math.abs(computed - value), `${slug}: computed ${computed}, stored ${value}`).toBeLessThanOrEqual(allowed);
}

/** Exact QPE outcome probability: |2^-t sum_x e^(2 pi i x (phi - m / 2^t))|^2, summed term by term. */
function qpeProbability(phi: number, m: number, t: number): number {
  const size = 2 ** t;
  let re = 0;
  let im = 0;
  for (let x = 0; x < size; x++) {
    const angle = 2 * Math.PI * x * (phi - m / size);
    re += Math.cos(angle) / size;
    im += Math.sin(angle) / size;
  }
  return re * re + im * im;
}

/** <x^2> of the Hadamard walk for one real coin start; the matrix is real, so (up + i down)/sqrt2 averages the two. */
function hadamardVariance(steps: number, startUp: boolean): number {
  const size = 2 * steps + 3;
  const origin = steps + 1;
  let up = new Float64Array(size);
  let down = new Float64Array(size);
  let nextUp = new Float64Array(size);
  let nextDown = new Float64Array(size);
  (startUp ? up : down)[origin] = 1;
  const s = Math.SQRT1_2;
  for (let t = 0; t < steps; t++) {
    for (let x = origin - t - 1; x <= origin + t + 1; x++) {
      nextUp[x] = (up[x + 1] + down[x + 1]) * s;
      nextDown[x] = (up[x - 1] - down[x - 1]) * s;
    }
    [up, nextUp] = [nextUp, up];
    [down, nextDown] = [nextDown, down];
  }
  let variance = 0;
  for (let x = 1; x < size - 1; x++) variance += (x - origin) ** 2 * (up[x] ** 2 + down[x] ** 2);
  return variance;
}

/** Variance of the unbiased classical walk after `steps` steps, by Markov recursion. */
function classicalVariance(steps: number): number {
  let p = new Map<number, number>([[0, 1]]);
  for (let t = 0; t < steps; t++) {
    const next = new Map<number, number>();
    for (const [x, weight] of p) {
      next.set(x - 1, (next.get(x - 1) ?? 0) + weight / 2);
      next.set(x + 1, (next.get(x + 1) ?? 0) + weight / 2);
    }
    p = next;
  }
  return [...p].reduce((sum, [x, weight]) => sum + x * x * weight, 0);
}

/**
 * Population variance of the parameter-shift gradient of <Z...Z> for the barren-plateau lesson's
 * ansatz (4n layers of Ry, Rz and a CNOT ring), over seeded uniform parameter draws. The lesson's
 * mulberry32 generator is repeated so the draws match; the state-vector simulation is separate.
 */
function gradientVariance(n: number, samples: number, seed: number): number {
  let a = seed >>> 0;
  const random = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const layers = 4 * n;
  const size = 2 ** n;
  const cost = (params: number[]) => {
    const re = new Float64Array(size);
    const im = new Float64Array(size);
    re[0] = 1;
    let next = 0;
    for (let layer = 0; layer < layers; layer++) {
      for (let q = 0; q < n; q++) {
        const c = Math.cos(params[next] / 2);
        const s = Math.sin(params[next++] / 2);
        const half = params[next++] / 2;
        const mask = 1 << (n - 1 - q);
        for (let i = 0; i < size; i++) {
          if (i & mask) continue;
          const k = i | mask;
          const [r0, i0, r1, i1] = [re[i], im[i], re[k], im[k]];
          const [x0, y0, x1, y1] = [c * r0 - s * r1, c * i0 - s * i1, s * r0 + c * r1, s * i0 + c * i1];
          re[i] = x0 * Math.cos(half) + y0 * Math.sin(half);
          im[i] = y0 * Math.cos(half) - x0 * Math.sin(half);
          re[k] = x1 * Math.cos(half) - y1 * Math.sin(half);
          im[k] = y1 * Math.cos(half) + x1 * Math.sin(half);
        }
      }
      for (let q = 0; q < n; q++) {
        const control = 1 << (n - 1 - q);
        const target = 1 << (n - 1 - ((q + 1) % n));
        for (let i = 0; i < size; i++) {
          if (!(i & control) || i & target) continue;
          [re[i], re[i | target]] = [re[i | target], re[i]];
          [im[i], im[i | target]] = [im[i | target], im[i]];
        }
      }
    }
    let value = 0;
    for (let i = 0; i < size; i++) {
      const odd = (i.toString(2).split("1").length - 1) % 2;
      value += (odd ? -1 : 1) * (re[i] ** 2 + im[i] ** 2);
    }
    return value;
  };
  const gradients = Array.from({ length: samples }, () => {
    const params = Array.from({ length: n * layers * 2 }, () => random() * 2 * Math.PI);
    const shifted = (by: number) => cost([params[0] + by, ...params.slice(1)]);
    return (shifted(Math.PI / 2) - shifted(-Math.PI / 2)) / 2;
  });
  const mean = gradients.reduce((sum, g) => sum + g, 0) / samples;
  return gradients.reduce((sum, g) => sum + (g - mean) ** 2, 0) / samples;
}

type Matrix = number[][];

function multiply(a: Matrix, b: Matrix): Matrix {
  return a.map((row) => b[0].map((_, j) => row.reduce((sum, entry, k) => sum + entry * b[k][j], 0)));
}

function kron(a: Matrix, b: Matrix): Matrix {
  return a.flatMap((ra) => b.map((rb) => ra.flatMap((x) => rb.map((y) => x * y))));
}

describe("advanced-algorithms-and-complexity numeric answers", () => {
  it("covers every numeric problem in the course", () => {
    const slugs = getAllProblems()
      .filter((p) => p.meta.course === "advanced-algorithms-and-complexity" && p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(slugs).toEqual([
      "dj-classical-queries-n12",
      "gradient-variance-at-n4-recall",
      "qpe-best-estimate-probability-phi-1-5",
      "qpe-tail-bound-at-j5",
      "quantum-walk-displacement-at-10000",
      "trotter-steps-for-target-error",
    ]);
  });

  // Smallest k such that k equal answers cannot come from a balanced function: k > 2^n / 2.
  // Checked first by listing every balanced function for small n.
  it("Deutsch-Jozsa exact classical query count", () => {
    const needed = (inputs: number) => {
      let queries = 1;
      while (queries <= inputs / 2) queries++;
      return queries;
    };
    for (const inputs of [4, 8, 16]) {
      // Truth tables with exactly half the bits set; a bit mask of the first k inputs.
      const balanced = Array.from({ length: 2 ** inputs }, (_, f) => f).filter(
        (f) => f.toString(2).split("1").length - 1 === inputs / 2,
      );
      const confusable = (k: number) =>
        balanced.some((f) => (f & (2 ** k - 1)) === 0 || (f & (2 ** k - 1)) === 2 ** k - 1);
      let k = 1;
      while (confusable(k)) k++;
      expect(k).toBe(needed(inputs));
    }
    expectAnswer("dj-classical-queries-n12", needed(2 ** 12));
  });

  // Var(n) = C 2^-n, so Var(6) = Var(4) * 2^-6 / 2^-4. The n=4 datum is re-measured here.
  it("gradient variance extrapolated from n=4 to n=6", () => {
    const measured = gradientVariance(4, 300, 1238);
    expect(measured).toBeCloseTo(2.707e-2, 5);
    const constant = measured / 2 ** -4;
    expectAnswer("gradient-variance-at-n4-recall", constant * 2 ** -6);
  });

  // P(b) = |2^-t sum_x e^(2 pi i x (phi - b/2^t))|^2 with b the most likely outcome.
  it("QPE best-estimate probability for phi=1/5, t=4", () => {
    const probabilities = Array.from({ length: 16 }, (_, m) => qpeProbability(1 / 5, m, 4));
    expectAnswer("qpe-best-estimate-probability-phi-1-5", Math.max(...probabilities));
  });

  // Bound 1 / (4 (j - 1/2)^2) at j = 5; it must also dominate the exact probabilities 5 steps either side.
  it("QPE tail bound at j=5", () => {
    const bound = 1 / (4 * 4.5 * 4.5);
    expectAnswer("qpe-tail-bound-at-j5", bound);
    for (let delta = -0.5; delta <= 0.5; delta += 0.05) {
      for (const j of [-5, 5]) {
        expect(qpeProbability((3 + delta) / 16, (3 + j + 16) % 16, 4)).toBeLessThanOrEqual(bound + 1e-12);
      }
    }
  });

  // The offset j in the bound is counted around the circle of 2^t outcomes. For phi=1/3, t=5
  // the plain difference m - b breaks the bound (m = 30, 31); the circular one never does.
  it("QPE tail bound holds for the offset taken modulo 2^t", () => {
    const size = 32;
    const best = Math.round(size / 3);
    const bound = (j: number) => 1 / (4 * (Math.abs(j) - 0.5) ** 2);
    for (let m = 0; m < size; m++) {
      let j = (m - best + size) % size;
      if (j > size / 2) j -= size;
      if (j !== 0) expect(qpeProbability(1 / 3, m, 5)).toBeLessThanOrEqual(bound(j));
    }
    expect(qpeProbability(1 / 3, 30, 5)).toBeGreaterThan(bound(30 - best));
  });

  // Classical Var(T_c) = T_c, so T_c equals the simulated quantum <x^2> at T = 10000.
  it("classical steps matching a 10000-step Hadamard walk", { timeout: 60_000 }, () => {
    for (const steps of [1, 7, 40]) expect(classicalVariance(steps)).toBeCloseTo(steps, 9);
    const quantum = (hadamardVariance(10000, true) + hadamardVariance(10000, false)) / 2;
    expectAnswer("quantum-walk-displacement-at-10000", quantum);
  });

  // Smallest n with (t^2 / 2n) ||[ZZ, XI + IX]||_F <= 0.01.
  it("Trotter steps for a 0.01 error bound", () => {
    const identity = [[1, 0], [0, 1]];
    const x = [[0, 1], [1, 0]];
    const z = [[1, 0], [0, -1]];
    const a = kron(z, z);
    const xi = kron(x, identity);
    const ix = kron(identity, x);
    const b = xi.map((row, i) => row.map((entry, j) => entry + ix[i][j]));
    const ab = multiply(a, b);
    const ba = multiply(b, a);
    const norm = Math.sqrt(ab.reduce((sum, row, i) => sum + row.reduce((s, v, j) => s + (v - ba[i][j]) ** 2, 0), 0));
    expect(norm).toBeCloseTo(4 * Math.SQRT2, 12);
    let n = 1;
    while (norm / (2 * n) > 0.01) n++;
    expectAnswer("trotter-steps-for-target-error", n);
  });
});
