import { describe, expect, it } from "vitest";
import { getAllProblems, getProblem } from "../../registry";

const LESSONS = [
  "apex/quantum-complexity-theory/query-complexity-and-lower-bounds",
  "apex/quantum-complexity-theory/capstone-what-we-know-and-dont",
];

/** Spectral norm by power iteration on M^T M; no closed form for row vectors is assumed. */
function spectralNorm(m: number[][]): number {
  const cols = m[0].length;
  // Uneven positive start vector, so the answer is not built into it.
  let v = Array.from({ length: cols }, (_, j) => 1 + j / cols);
  let sigma = 0;
  for (let step = 0; step < 50; step++) {
    const u = m.map((row) => row.reduce((s, a, j) => s + a * v[j], 0));
    const w = v.map((_, j) => u.reduce((s, ui, i) => s + m[i][j] * ui, 0));
    const length = Math.hypot(...w);
    if (length === 0) return 0;
    v = w.map((x) => x / length);
    sigma = Math.hypot(...m.map((row) => row.reduce((s, a, j) => s + a * v[j], 0)));
  }
  return sigma;
}

describe("oracle: quantum-complexity-theory-2 numeric problems", () => {
  it("covers every numeric problem in the chunk", () => {
    const numeric = getAllProblems()
      .filter((p) => LESSONS.includes(p.meta.lesson ?? "") && p.meta.problemType === "numeric")
      .map((p) => p.meta.slug);
    expect(numeric).toEqual(["query-complexity-adversary-bound-n64"]);
  });

  it("query-complexity-adversary-bound-n64", () => {
    const problem = getProblem("query-complexity-adversary-bound-n64");
    if (!problem || problem.answer.type !== "numeric") throw new Error("numeric problem missing");

    // ADV(OR_N) = ||Gamma|| / max_i ||Gamma o D_i||, built from the N+1 explicit inputs.
    const N = 64;
    const noInput = Array<number>(N).fill(0);
    const yesInputs = Array.from({ length: N }, (_, k) => noInput.map((_, i) => (i === k ? 1 : 0)));
    const gamma = [yesInputs.map(() => 1)];
    const perBit = noInput.map((_, i) =>
      spectralNorm([gamma[0].map((g, k) => (yesInputs[k][i] !== noInput[i] ? g : 0))])
    );
    const adv = spectralNorm(gamma) / Math.max(...perBit);

    // Stored tolerance is 0; 1e-12 only absorbs power-iteration rounding.
    expect(Math.abs(adv - problem.answer.value)).toBeLessThanOrEqual(problem.answer.tolerance + 1e-12);
  });
});
