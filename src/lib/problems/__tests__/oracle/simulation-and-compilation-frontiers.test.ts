import { describe, expect, it } from "vitest";
import { getAllProblems, getProblem } from "../../registry";

const COURSE = "apex/simulation-and-compilation-frontiers/";

function check(slug: string, recomputed: number) {
  const problem = getProblem(slug);
  if (!problem || problem.answer.type !== "numeric") throw new Error(`numeric problem missing: ${slug}`);
  const { value, tolerance, toleranceType } = problem.answer;
  const window = toleranceType === "relative" ? tolerance * Math.abs(value) : tolerance;
  expect(Math.abs(recomputed - value)).toBeLessThanOrEqual(window);
}

/** Rank of a real matrix by Gaussian elimination. */
function rank(rows: number[][]): number {
  const m = rows.map((row) => [...row]);
  let r = 0;
  for (let col = 0; col < m[0].length && r < m.length; col++) {
    const pivot = m.findIndex((row, i) => i >= r && Math.abs(row[col]) > 1e-12);
    if (pivot < 0) continue;
    [m[r], m[pivot]] = [m[pivot], m[r]];
    for (let i = r + 1; i < m.length; i++) {
      const f = m[i][col] / m[r][col];
      for (let k = col; k < m[0].length; k++) m[i][k] -= f * m[r][k];
    }
    r++;
  }
  return r;
}

describe("oracle: simulation-and-compilation-frontiers numeric problems", () => {
  it("covers every numeric problem in the chunk", () => {
    const numeric = getAllProblems()
      .filter((p) => (p.meta.lesson ?? "").startsWith(COURSE) && p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(numeric).toEqual([
      "area-law-minimum-bond-dimension",
      "capstone-pipeline-routed-gate-count-fewer-steps",
      "classical-simulation-bell-pair-bond-dimension",
      "clifford-t-ross-selinger-tcount-for-epsilon",
      "molecular-simulation-electron-configuration-count",
      "noise-aware-compilation-swap-overhead-alternate-routing",
      "w-state-entropy-and-bond-dimension",
    ]);
  });

  it("area-law-minimum-bond-dimension", () => {
    // smallest integer chi with log2(chi) >= 2
    let chi = 1;
    while (Math.log2(chi) < 2) chi++;
    check("area-law-minimum-bond-dimension", chi);
  });

  it("capstone-pipeline-routed-gate-count-fewer-steps", () => {
    // sum over 15 steps of (2.5 * 50 routed two-qubit gates + 30 T gates)
    let total = 0;
    for (let step = 0; step < 15; step++) total += 2.5 * 50 + 30;
    check("capstone-pipeline-routed-gate-count-fewer-steps", total);
  });

  it("classical-simulation-bell-pair-bond-dimension", () => {
    // Schmidt rank = rank of the amplitude matrix M[qubits 0-4][qubits 5-9] of the circuit's output
    let state = new Array<number>(1024).fill(0);
    state[0] = 1;
    const bit = (q: number) => 1 << (9 - q);
    for (let q = 0; q < 5; q++) {
      const next = [...state];
      for (let i = 0; i < 1024; i++) {
        if (i & bit(q)) continue;
        next[i] = (state[i] + state[i | bit(q)]) / Math.SQRT2;
        next[i | bit(q)] = (state[i] - state[i | bit(q)]) / Math.SQRT2;
      }
      state = next;
    }
    for (let q = 0; q < 5; q++) {
      state = state.map((_, i) => state[i & bit(q) ? i ^ bit(q + 5) : i]);
    }
    const matrix = Array.from({ length: 32 }, (_, a) => state.slice(a * 32, a * 32 + 32));
    check("classical-simulation-bell-pair-bond-dimension", rank(matrix));
  });

  it("clifford-t-ross-selinger-tcount-for-epsilon", () => {
    // round(3.5 * log2(1/1e-6)), the formula the prompt states
    check("clifford-t-ross-selinger-tcount-for-epsilon", Math.round((3.5 * Math.log(1e6)) / Math.LN2));
  });

  it("molecular-simulation-electron-configuration-count", () => {
    // number of 10-bit occupation strings with exactly 5 ones
    let count = 0;
    for (let s = 0; s < 1024; s++) {
      if (s.toString(2).split("1").length - 1 === 5) count++;
    }
    check("molecular-simulation-electron-configuration-count", count);
  });

  it("noise-aware-compilation-swap-overhead-alternate-routing", () => {
    // walk one qubit adjacent to its partner and back, counting each adjacent SWAP
    let swaps = 0;
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [0, 3], [1, 3]]) {
      let position = a;
      while (b - position > 1) {
        position++;
        swaps++;
      }
      while (position > a) {
        position--;
        swaps++;
      }
    }
    check("noise-aware-compilation-swap-overhead-alternate-routing", swaps);
  });

  it("w-state-entropy-and-bond-dimension", () => {
    // S = -sum(l log2 l) over the eigenvalues of rho_1 = M M^T for the W amplitude matrix (2 x 4)
    const a = 1 / Math.sqrt(3);
    const m = [
      [0, a, a, 0],
      [a, 0, 0, 0],
    ];
    const dot = (i: number, j: number) => m[i].reduce((sum, x, k) => sum + x * m[j][k], 0);
    const [p, q, r] = [dot(0, 0), dot(0, 1), dot(1, 1)];
    const gap = Math.sqrt((p - r) ** 2 + 4 * q * q);
    const entropy = [(p + r + gap) / 2, (p + r - gap) / 2].reduce((s, l) => s - l * Math.log2(l), 0);
    check("w-state-entropy-and-bond-dimension", entropy);
  });
});
