import { describe, expect, it } from "vitest";
import { getAllProblems, getProblem } from "../../registry";

/**
 * Independent oracle for the numeric problems of chunk
 * "entanglement-and-measurement-1". Plain arithmetic and explicit matrices
 * only: none of the quantum helpers the problems compute their answers with.
 */

type M = number[][];
const mul = (a: M, b: M): M => a.map((row) => b[0].map((_, j) => row.reduce((s, x, k) => s + x * b[k][j], 0)));
const trace = (a: M): number => a.reduce((s, row, i) => s + row[i], 0);
const outer = (v: number[]): M => v.map((x) => v.map((y) => x * y));
const h2 = (p: number): number => -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);

/** 2|ad - bc| for amplitudes given as [re, im] pairs. */
function concurrence(a: number[], b: number[], c: number[], d: number[]): number {
  const times = (x: number[], y: number[]) => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]];
  const ad = times(a, d);
  const bc = times(b, c);
  return 2 * Math.hypot(ad[0] - bc[0], ad[1] - bc[1]);
}

const oracle: Record<string, () => number> = {
  // S = AB + AB' + A'B - A'B' with A = A' = +1, B = +1, B' = -1
  "deterministic-lhv-chsh-value": () => 1 * 1 + 1 * -1 + 1 * 1 - 1 * -1,
  // p1 = Tr(rho P1), rho = diag(0.75, 0.25), P1 = |1><1|
  "measuring-p1-on-biased-mixture": () =>
    trace(mul([[0.75, 0], [0, 0.25]], outer([0, 1]))),
  // C = 2|ad - bc|, a = sqrt(.5), d = sqrt(.5) e^{i pi/6}
  "phase-invariance-of-entanglement-measures": () => {
    const r = Math.sqrt(0.5);
    return concurrence([r, 0], [0, 0], [0, 0], [r * Math.cos(Math.PI / 6), r * Math.sin(Math.PI / 6)]);
  },
  // C = 2|ad - bc|, b = 1/sqrt2, c = -1/sqrt2
  "psi-minus-concurrence": () => concurrence([0, 0], [Math.SQRT1_2, 0], [-Math.SQRT1_2, 0], [0, 0]),
  // Tr(rho_A^2) for a|00> + d|11> with |ad| = 0.48: weights x, 1-x with x(1-x) = 0.48^2
  "purity-between-two-known-values": () => {
    const x = (1 + Math.sqrt(1 - 4 * 0.48 * 0.48)) / 2;
    return x * x + (1 - x) * (1 - x);
  },
  // same construction with |ad| = C/2 = 0.3
  "purity-from-concurrence": () => {
    const x = (1 + Math.sqrt(1 - 0.6 * 0.6)) / 2;
    return x * x + (1 - x) * (1 - x);
  },
  // rho01 of 0.5|0><0| + 0.25|1><1| + 0.25|+><+|
  "three-component-mixture-entry": () => {
    const parts: [number, M][] = [
      [0.5, outer([1, 0])],
      [0.25, outer([0, 1])],
      [0.25, outer([Math.SQRT1_2, Math.SQRT1_2])],
    ];
    return parts.reduce((s, [p, m]) => s + p * m[0][1], 0);
  },
  // S(rho_A) = H2(0.99) bits
  "weakly-entangled-state-entropy": () => h2(0.99),
};

const LESSONS = [
  "bells-theorem-and-local-hidden-variables",
  "capstone-analyzing-quantum-correlations",
  "concurrence-a-two-qubit-measure",
  "convex-combinations-and-physical-mixtures",
  "entanglement-entropy-for-pure-states",
  "evolution-and-measurement-of-density-matrices",
].map((s) => `quantum-computing/entanglement-and-measurement/${s}`);

describe("oracle: entanglement-and-measurement-1", () => {
  it("covers every numeric problem attached to the chunk's lessons", () => {
    const numeric = getAllProblems()
      .filter((p) => p.answer.type === "numeric" && LESSONS.includes(p.meta.lesson ?? ""))
      .map((p) => p.meta.slug)
      .sort();
    expect(numeric).toEqual(Object.keys(oracle).sort());
  });

  it.each(Object.keys(oracle))("%s", (slug) => {
    const problem = getProblem(slug);
    expect(problem).toBeDefined();
    const answer = problem!.answer;
    if (answer.type !== "numeric") throw new Error(`${slug} is not numeric`);
    const scale = answer.toleranceType === "relative" ? Math.abs(answer.value) : 1;
    expect(Math.abs(oracle[slug]() - answer.value)).toBeLessThanOrEqual(answer.tolerance * scale);
    // no near miss may sit inside the accepted window
    for (const miss of answer.nearMisses ?? []) {
      expect(Math.abs(miss.value - answer.value)).toBeGreaterThan(answer.tolerance * scale);
    }
  });

  // x-gate-on-biased-mixture is multiple choice: X rho X swaps the diagonal.
  it("x-gate-on-biased-mixture marks diag(0.25, 0.75)", () => {
    const X: M = [[0, 1], [1, 0]];
    const out = mul(mul(X, [[0.75, 0], [0, 0.25]]), X);
    expect(out).toEqual([[0.25, 0], [0, 0.75]]);
    const answer = getProblem("x-gate-on-biased-mixture")!.answer;
    expect(answer.type === "multiple-choice" && answer.correctOptionId).toBe("a");
  });

  // psi-minus feedback: losing the minus sign on c leaves |ad - bc|, and so C, unchanged.
  it("dropping the sign in |Psi-> does not give concurrence 0", () => {
    const r = Math.SQRT1_2;
    expect(concurrence([0, 0], [r, 0], [r, 0], [0, 0])).toBeCloseTo(1, 12);
  });
});
