// Independent recomputation of every numeric problem in the chunk
// "qubits-and-quantum-states-1". Plain [re, im] arithmetic only; nothing here
// uses the quantum engine that the problems compute their answers with.
import { describe, expect, it } from "vitest";
import { getAllProblems, getProblem } from "../../registry";

type C = [number, number];

const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const conj = (a: C): C => [a[0], -a[1]];
const abs2 = (a: C) => mul(a, conj(a))[0];

const r = Math.SQRT1_2;
const H: C[][] = [
  [[r, 0], [r, 0]],
  [[r, 0], [-r, 0]],
];
const S: C[][] = [
  [[1, 0], [0, 0]],
  [[0, 0], [0, 1]],
];
const apply = (m: C[][], v: C[]): C[] => m.map((row) => row.reduce<C>((sum, x, j) => add(sum, mul(x, v[j])), [0, 0]));
/** <a|b> = sum_i conj(a_i) b_i */
const inner = (a: C[], b: C[]): C => a.reduce<C>((sum, x, i) => add(sum, mul(conj(x), b[i])), [0, 0]);

const zero: C[] = [[1, 0], [0, 0]];
const plus: C[] = [[r, 0], [r, 0]];

const recomputed: Record<string, () => number> = {
  // arg(a + bi) = atan2(b, a)
  "phase-of-1-plus-i": () => Math.atan2(1, 1),
  // |z| = sqrt(z z*)
  "modulus-of-3-minus-4i": () => Math.sqrt(abs2([3, -4])),
  // <0|+> = sum_i conj(0_i) +_i
  "zero-plus-inner-product": () => inner(zero, plus)[0],
  // P(+) = |<+|psi>|^2 with psi = (1, e^{i 2pi/3}) / sqrt 2
  "p-plus-at-two-thirds-pi-phase": () =>
    abs2(inner(plus, [[r, 0], [r * Math.cos((2 * Math.PI) / 3), r * Math.sin((2 * Math.PI) / 3)]])),
  // P(+) = |<+|psi>|^2 with psi = (1/2, sqrt 3 / 2)
  "p-plus-for-known-amplitudes": () => abs2(inner(plus, [[0.5, 0], [Math.sqrt(3) / 2, 0]])),
  // P(0) = |<0| H S H |0>|^2
  "p0-after-h-s-h-on-zero": () => abs2(apply(H, apply(S, apply(H, zero)))[0]),
};

const LESSONS = [
  "building-qubit-circuits",
  "complex-numbers-for-quantum-mechanics",
  "dirac-notation",
  "global-and-relative-phase",
  "measurement-and-probability",
].map((name) => `quantum-computing/qubits-and-quantum-states/${name}`);

describe("oracle: qubits-and-quantum-states-1", () => {
  it("covers every numeric problem of the chunk's lessons", () => {
    const numeric = getAllProblems()
      .filter((p) => p.question.type === "numeric" && LESSONS.includes(p.meta.lesson ?? ""))
      .map((p) => p.meta.slug);
    expect(numeric.sort()).toEqual(Object.keys(recomputed).sort());
  });

  it.each(Object.keys(recomputed))("%s", (slug) => {
    const answer = getProblem(slug)?.answer;
    if (answer?.type !== "numeric") throw new Error(`no numeric problem "${slug}"`);
    // The stored value is computed, so it must match to floating precision. The
    // grading tolerance would let a key that is wrong in the third digit pass.
    expect(answer.value).toBeCloseTo(recomputed[slug](), 9);
  });

  it("hxh-identity keys the vector HXH|1> returns, sign included", () => {
    const X: C[][] = [
      [[0, 0], [1, 0]],
      [[1, 0], [0, 0]],
    ];
    const out = apply(H, apply(X, apply(H, [[0, 0], [1, 0]])));
    expect(out[0][0]).toBeCloseTo(0, 12);
    expect(out[1][0]).toBeCloseTo(-1, 12);

    const problem = getProblem("hxh-identity");
    if (problem?.question.type !== "multiple-choice" || problem.answer.type !== "multiple-choice") {
      throw new Error('no multiple-choice problem "hxh-identity"');
    }
    const { correctOptionId } = problem.answer;
    const keyed = problem.question.options.find((o) => o.id === correctOptionId)?.text;
    expect(keyed).toBe("$-|1\\rangle$");
  });
});
