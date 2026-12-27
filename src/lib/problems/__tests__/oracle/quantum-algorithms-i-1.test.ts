import { describe, expect, it } from "vitest";
import { getProblem } from "../../registry";

/** Independent recomputation of every numeric answer in chunk quantum-algorithms-i-1 (no quantum engine imports). */

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const dot = (a: number[], b: number[]) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const apply = (m: number[][], v: number[]) => m.map((row) => dot(row, v));

const expected: Record<string, () => number> = {
  // Diffusion D = 2|s><s| - I on |00>: P(00) = (D_00)^2 with D_ij = 2/4 - delta_ij.
  "diffusion-on-non-uniform-state": () => {
    const d = range(4).map((i) => range(4).map((j) => 2 / 4 - (i === j ? 1 : 0)));
    return apply(d, [1, 0, 0, 0])[0] ** 2;
  },

  // Grover, N = 32: four rounds of (flip the marked amplitude, then v -> 2 mean(v) - v).
  "grover-success-probability-closed-form": () => {
    let v = range(32).map(() => 1 / Math.sqrt(32));
    for (let k = 0; k < 4; k++) {
      v = v.map((a, i) => (i === 7 ? -a : a));
      const mean = v.reduce((sum, a) => sum + a, 0) / 32;
      v = v.map((a) => 2 * mean - a);
    }
    return v[7] ** 2;
  },

  // Kickback: f(0) = 1 applies X to |->, so the sign is <-| X |->.
  "phase-kickback-sign-for-f0": () => {
    const minus = [Math.SQRT1_2, -Math.SQRT1_2];
    return dot(minus, apply([[0, 1], [1, 0]], minus));
  },

  // Deterministic classical worst case at n = 16: half of the 2^16 inputs, plus one.
  "speedup-factor-comparison": () => 2 ** 16 / 2 + 1,

  // H|0> three times: each outcome has probability (1/sqrt 2)^(2*3).
  "three-qubit-uniform-superposition": () => Math.SQRT1_2 ** 6,
};

describe("oracle: quantum-algorithms-i-1 numeric answers", () => {
  it.each(Object.keys(expected))("%s", (slug) => {
    const problem = getProblem(slug);
    if (problem?.answer.type !== "numeric") throw new Error(`${slug} is not a numeric problem`);
    const { value, tolerance } = problem.answer;
    expect(Math.abs(expected[slug]() - value)).toBeLessThanOrEqual(tolerance ?? 0);
  });
});
