/**
 * Oracle for the numeric problems of Advanced Topics in Quantum Mechanics.
 * Every answer is recomputed here with plain arithmetic on 2x2 real matrices
 * and Gaussian kernels, without the src/lib/quantum helpers the problem files
 * use, and compared within the problem's own tolerance.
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

/** Real 2x2 matrices are enough: every operator and state here is real. */
type M = number[][];
const mul = (a: M, b: M): M => a.map((row) => [0, 1].map((j) => row[0] * b[0][j] + row[1] * b[1][j]));
const add = (a: M, b: M): M => a.map((row, i) => row.map((v, j) => v + b[i][j]));
const transpose = (a: M): M => [0, 1].map((i) => [a[0][i], a[1][i]]);

/** n rounds of rho -> (1 - l/2) rho + (l/2) Z rho Z, starting from |+><+|. */
function dephasedPlus(lambda: number, n: number): M {
  const z: M = [[1, 0], [0, -1]];
  let rho: M = [[0.5, 0.5], [0.5, 0.5]];
  for (let step = 0; step < n; step++) {
    const flipped = mul(mul(z, rho), z);
    rho = add(
      rho.map((row) => row.map((v) => (1 - lambda / 2) * v)),
      flipped.map((row) => row.map((v) => (lambda / 2) * v)),
    );
  }
  return rho;
}

/** Euclidean free kernel with m = hbar = 1. */
const kernel = (xf: number, xi: number, tau: number) =>
  Math.exp(-((xf - xi) ** 2) / (2 * tau)) / Math.sqrt(2 * Math.PI * tau);

describe("advanced-quantum-mechanics numeric answers", () => {
  it("covers every numeric problem in the course", () => {
    const slugs = getAllProblems()
      .filter((p) => p.meta.course === "advanced-quantum-mechanics" && p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(slugs).toEqual([
      "amplitude-damping-trace-check",
      "composition-law-relative-error",
      "euclidean-propagator-at-origin",
      "long-run-purity-limit",
      "off-diagonal-after-three-applications",
    ]);
  });

  it("amplitude-damping-trace-check: <1| K0^T K0 + K1^T K1 |1>", () => {
    const gamma = 0.4;
    const k0: M = [[1, 0], [0, Math.sqrt(1 - gamma)]];
    const k1: M = [[0, Math.sqrt(gamma)], [0, 0]];
    const sum = add(mul(transpose(k0), k0), mul(transpose(k1), k1));
    expectAnswer("amplitude-damping-trace-check", sum[1][1]);
  });

  it("composition-law-relative-error: k = log10 |midpoint integral - exact| / exact", () => {
    const h = 0.01;
    let sum = 0;
    for (let x = -30; x <= 32; x += h) sum += kernel(2, x, 0.75) * kernel(x, 0, 0.75) * h;
    const exact = kernel(2, 0, 1.5);
    const error = Math.max(Math.abs(sum - exact) / exact, Number.EPSILON);
    expect(error).toBeLessThan(1e-12);
    expectAnswer("composition-law-relative-error", Math.round(Math.log10(error)));
  });

  it("euclidean-propagator-at-origin: 1 / sqrt(2 pi)", () => {
    expectAnswer("euclidean-propagator-at-origin", 1 / Math.sqrt(2 * Math.PI));
  });

  it("long-run-purity-limit: Tr(rho^2) after 50 dephasing rounds", () => {
    const rho = dephasedPlus(0.3, 50);
    const square = mul(rho, rho);
    expectAnswer("long-run-purity-limit", square[0][0] + square[1][1]);
  });

  it("off-diagonal-after-three-applications: 0.5 (1 - lambda)^3", () => {
    expect(dephasedPlus(0.3, 3)[0][1]).toBeCloseTo(0.5 * 0.7 ** 3, 12);
    expectAnswer("off-diagonal-after-three-applications", dephasedPlus(0.3, 3)[0][1]);
  });
});
