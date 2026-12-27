/**
 * Oracle for the numeric problems of Quantum Algorithms II. Every answer is
 * recomputed here with plain arithmetic, without the src/lib/quantum helpers
 * the problem files use, and compared within the problem's own tolerance.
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

/** Smallest r > 0 with a^r = 1 (mod n), by trial multiplication. */
function order(a: number, n: number): number {
  let power = a % n;
  let r = 1;
  while (power !== 1) {
    power = (power * a) % n;
    r++;
  }
  return r;
}

/** P(k) = sum over y of |(1/2^t) sum_{x: a^x mod n = y} e^(2 pi i x k / 2^t)|^2. */
function periodDistribution(a: number, n: number, t: number): number[] {
  const size = 2 ** t;
  const residues: number[] = [];
  for (let x = 0, power = 1; x < size; x++, power = (power * a) % n) residues.push(power);
  return Array.from({ length: size }, (_, k) => {
    let total = 0;
    for (const y of new Set(residues)) {
      let re = 0;
      let im = 0;
      residues.forEach((residue, x) => {
        if (residue !== y) return;
        re += Math.cos((2 * Math.PI * x * k) / size) / size;
        im += Math.sin((2 * Math.PI * x * k) / size) / size;
      });
      total += re * re + im * im;
    }
    return total;
  });
}

describe("quantum-algorithms-ii numeric answers", () => {
  it("covers every numeric problem in the course", () => {
    const slugs = getAllProblems()
      .filter((p) => p.meta.course === "quantum-algorithms-ii" && p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(slugs).toEqual([
      "expected-cut-four-edges",
      "ground-energy-of-pauli-x",
      "order-of-2-mod-21",
      "period-finding-peak-locations",
      "period-finding-total-probability",
      "qaoa-approximation-ratio",
      "vqe-convergence-accuracy",
    ]);
  });

  it("expected cut of the uniform superposition on the 4-cycle", () => {
    // <C> = (1/16) sum over all 16 colourings of the number of edges whose ends differ.
    const edges = [[0, 1], [1, 2], [2, 3], [3, 0]];
    let total = 0;
    for (let z = 0; z < 16; z++) total += edges.filter(([i, j]) => ((z >> i) & 1) !== ((z >> j) & 1)).length;
    expectAnswer("expected-cut-four-edges", total / 16);
  });

  it("ground energy of X", () => {
    // smaller root of lambda^2 - tr(X) lambda + det(X) = 0, from the matrix entries
    const [[a, b], [c, d]] = [[0, 1], [1, 0]];
    const trace = a + d;
    const det = a * d - b * c;
    expectAnswer("ground-energy-of-pauli-x", (trace - Math.sqrt(trace * trace - 4 * det)) / 2);
  });

  it("order of 2 mod 21", () => {
    // first r with 2^r = 1 (mod 21)
    expectAnswer("order-of-2-mod-21", order(2, 21));
  });

  it("number of peaks for a=4, N=15, t=6", () => {
    // count outcomes of the explicit 64-point Fourier transform with nonzero probability
    const peaks = periodDistribution(4, 15, 6).filter((p) => p > 1e-9).length;
    expect(peaks).toBe(order(4, 15));
    expectAnswer("period-finding-peak-locations", peaks);
  });

  it("total probability for a=7, N=15, t=6", () => {
    // sum of P(k) over all 64 outcomes
    expectAnswer("period-finding-total-probability", periodDistribution(7, 15, 6).reduce((s, p) => s + p, 0));
  });

  it("QAOA approximation ratio on the triangle", () => {
    // 8-amplitude simulation: |+++>, phase e^(-i g cut(z)), then exp(-i b X) on each qubit
    const g = 0.6;
    const b = 0.3;
    const cuts = Array.from({ length: 8 }, (_, z) =>
      [[0, 1], [1, 2], [0, 2]].filter(([i, j]) => ((z >> i) & 1) !== ((z >> j) & 1)).length,
    );
    const re = cuts.map((c) => Math.cos(g * c) / Math.sqrt(8));
    const im = cuts.map((c) => -Math.sin(g * c) / Math.sqrt(8));
    for (let q = 0; q < 3; q++) {
      for (let z = 0; z < 8; z++) {
        if (z & (1 << q)) continue;
        const w = z | (1 << q);
        const [r0, i0, r1, i1] = [re[z], im[z], re[w], im[w]];
        // (cos b) I - i (sin b) X
        re[z] = Math.cos(b) * r0 + Math.sin(b) * i1;
        im[z] = Math.cos(b) * i0 - Math.sin(b) * r1;
        re[w] = Math.cos(b) * r1 + Math.sin(b) * i0;
        im[w] = Math.cos(b) * i1 - Math.sin(b) * r0;
      }
    }
    const expected = cuts.reduce((s, c, z) => s + (re[z] ** 2 + im[z] ** 2) * c, 0);
    expectAnswer("qaoa-approximation-ratio", expected / Math.max(...cuts));
  });

  it("VQE pattern search error for H = 0.6 Z + 0.8 X", () => {
    // <H> = 0.6 cos(theta) + 0.8 sin(theta) cos(phi); coordinate search from (pi/2, 0), step 0.5, error = E + 1
    const cost = (theta: number, phi: number) => 0.6 * Math.cos(theta) + 0.8 * Math.sin(theta) * Math.cos(phi);
    let at: [number, number] = [Math.PI / 2, 0];
    let energy = cost(...at);
    let step = 0.5;
    for (let i = 0; i < 80 && step > 1e-6; i++) {
      const moves: [number, number][] = [
        [at[0] + step, at[1]],
        [at[0] - step, at[1]],
        [at[0], at[1] + step],
        [at[0], at[1] - step],
      ];
      const best = moves.reduce((a, c) => (cost(...c) < cost(...a) ? c : a), at);
      if (cost(...best) < energy - 1e-12) {
        at = best;
        energy = cost(...best);
      } else {
        step /= 2;
      }
    }
    expectAnswer("vqe-convergence-accuracy", Math.abs(energy + 1));
  });
});
