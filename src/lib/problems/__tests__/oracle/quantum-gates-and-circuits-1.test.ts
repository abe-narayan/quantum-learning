// Independent recomputation of every numeric problem in the chunk
// "quantum-gates-and-circuits-1". Explicit real matrices only; nothing here
// uses the quantum engine that the problems compute their answers with.
import { describe, expect, it } from "vitest";
import { getAllProblems, getProblem } from "../../registry";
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

function numeric(slug: string): NumericProblem["answer"] {
  const problem = getProblem(slug);
  if (!problem || problem.answer.type !== "numeric") throw new Error(`no numeric problem "${slug}"`);
  return problem.answer;
}

function expectAnswer(slug: string, expected: number) {
  const answer = numeric(slug);
  const window = answer.toleranceType === "relative" ? answer.tolerance * Math.abs(answer.value) : answer.tolerance;
  expect(Math.abs(answer.value - expected)).toBeLessThanOrEqual(window);
}

const recomputed: Record<string, () => number> = {
  // P(1) = |<1|H|0>|^2
  "bb84-mismatched-basis-probability": () => apply(H, basis(2, 0))[1] ** 2,
  // <11| (P0 x I + P1 x Z) |11>
  "cz-amplitude-on-eleven": () => apply(add(kron(P0, I), kron(P1, Z)), basis(4, 3))[3],
  // |<111| CNOT(0,2) CNOT(0,1) (H x I x I) |000>|^2
  "ghz-measurement-probability-111": () => {
    let state = apply(kron(H, I, I), basis(8, 0));
    state = apply(add(kron(P0, I, I), kron(P1, X, I)), state);
    state = apply(add(kron(P0, I, I), kron(P1, I, X)), state);
    return state[7] ** 2;
  },
  // |<01| CNOT(0,1) (H x I) |01>|^2
  "psi-plus-from-zero-one-probability": () =>
    apply(add(kron(P0, I), kron(P1, X)), apply(kron(H, I), basis(4, 1)))[1] ** 2,
};

const LESSONS = [
  "bb84-quantum-key-distribution",
  "bell-states-and-entanglement",
  "building-quantum-circuits",
  "controlled-gates-and-cnot",
].map((slug) => `quantum-computing/quantum-gates-and-circuits/${slug}`);

describe("oracle: quantum-gates-and-circuits-1 numeric problems", () => {
  it("covers every numeric problem of the chunk's lessons", () => {
    const slugs = getAllProblems()
      .filter((p) => p.meta.problemType === "numeric" && LESSONS.includes(p.meta.lesson ?? ""))
      .map((p) => p.meta.slug);
    expect(slugs.sort()).toEqual(Object.keys(recomputed).sort());
  });

  it.each(Object.keys(recomputed))("%s matches the stored answer", (slug) => {
    expectAnswer(slug, recomputed[slug]());
  });

  it("flags a wrong value (the comparison is not vacuous)", () => {
    expect(() => expectAnswer("cz-amplitude-on-eleven", 1)).toThrow();
  });
});
