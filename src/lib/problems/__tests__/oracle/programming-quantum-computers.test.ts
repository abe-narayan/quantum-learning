// Independent recomputation of every numeric problem in the chunk
// "programming-quantum-computers". Explicit matrices and direct counting only;
// nothing here uses the circuit engine the problems compute their answers with.
import { describe, expect, it } from "vitest";
import { getProblem, getProblemsForCourse } from "../../registry";
import type { NumericProblem } from "../../types";

type Matrix = number[][];

const I: Matrix = [[1, 0], [0, 1]];
const X: Matrix = [[0, 1], [1, 0]];
const Z: Matrix = [[1, 0], [0, -1]];
const H: Matrix = [[1, 1], [1, -1]].map((row) => row.map((v) => v / Math.sqrt(2)));
const P0: Matrix = [[1, 0], [0, 0]];
const P1: Matrix = [[0, 0], [0, 1]];

/** Kronecker product, left factor most significant (qubit 0 is the left digit). */
const kron = (...factors: Matrix[]): Matrix =>
  factors.reduce((a, b) => a.flatMap((ra) => b.map((rb) => ra.flatMap((x) => rb.map((y) => x * y)))));
const add = (a: Matrix, b: Matrix): Matrix => a.map((row, i) => row.map((v, j) => v + b[i][j]));
const apply = (m: Matrix, v: number[]) => m.map((row) => row.reduce((sum, x, j) => sum + x * v[j], 0));
const basis = (dim: number, index: number) => Array.from({ length: dim }, (_, i) => (i === index ? 1 : 0));

/** Standard deviation of Binomial(n, p), summed from the distribution itself. */
function binomialStandardDeviation(n: number, p: number): number {
  const mode = Math.floor(n * p);
  const weight = new Array<number>(n + 1).fill(0);
  weight[mode] = 1;
  for (let k = mode; k < n; k++) weight[k + 1] = (weight[k] * (n - k) * p) / ((k + 1) * (1 - p));
  for (let k = mode; k > 0; k--) weight[k - 1] = (weight[k] * k * (1 - p)) / ((n - k + 1) * p);
  const total = weight.reduce((a, b) => a + b, 0);
  const mean = weight.reduce((a, w, k) => a + w * k, 0) / total;
  return Math.sqrt(weight.reduce((a, w, k) => a + w * (k - mean) ** 2, 0) / total);
}

const recomputed: Record<string, () => number> = {
  // Count the basis strings: each of the 20 qubits doubles the list.
  "amplitudes-for-20-qubits": () => {
    let strings = [""];
    for (let qubit = 0; qubit < 20; qubit++) strings = strings.flatMap((s) => [`${s}0`, `${s}1`]);
    return strings.length;
  },
  // |<000| CNOT(1,2) CNOT(0,1) (H x I x I) |000>|^2
  "ghz-exact-probability": () => {
    let state = apply(kron(H, I, I), basis(8, 0));
    state = apply(add(kron(P0, I, I), kron(P1, X, I)), state);
    state = apply(add(kron(I, P0, I), kron(I, P1, X)), state);
    return state[0] ** 2;
  },
  // |<1| H Z H |0>|^2
  "hzh-equals-x-check": () => apply(H, apply(Z, apply(H, basis(2, 0))))[1] ** 2,
  // sigma of Binomial(10000, 1/2), from the pmf rather than sqrt(np(1-p))
  "shot-noise-standard-deviation-10000": () => binomialStandardDeviation(10000, 0.5),
};

function numeric(slug: string): NumericProblem["answer"] {
  const problem = getProblem(slug);
  if (!problem || problem.answer.type !== "numeric") throw new Error(`no numeric problem "${slug}"`);
  return problem.answer;
}

describe("oracle: programming-quantum-computers", () => {
  it("covers every numeric problem in the course", () => {
    const slugs = getProblemsForCourse("programming-quantum-computers")
      .filter((problem) => problem.question.type === "numeric")
      .map((problem) => problem.meta.slug)
      .sort();
    expect(Object.keys(recomputed).sort()).toEqual(slugs);
  });

  it.each(Object.keys(recomputed))("%s", (slug) => {
    const answer = numeric(slug);
    const window = answer.toleranceType === "relative" ? answer.tolerance * Math.abs(answer.value) : answer.tolerance;
    expect(Math.abs(answer.value - recomputed[slug]())).toBeLessThanOrEqual(window);
  });
});
