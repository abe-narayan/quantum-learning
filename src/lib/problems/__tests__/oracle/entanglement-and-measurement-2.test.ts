/**
 * Independent oracle for the numeric problems of the physics-check chunk
 * "entanglement-and-measurement-2". Every expected value is recomputed here with
 * plain arithmetic on real matrices; none of the densityMatrix, partialTrace or
 * chsh helpers the problem files use for their answers is imported.
 */
import { describe, expect, it } from "vitest";
import { getProblem, getProblemsForLesson } from "../../registry";

type M = number[][];

const mul = (a: M, b: M): M => a.map((row) => b[0].map((_, j) => row.reduce((s, x, k) => s + x * b[k][j], 0)));
const tr = (a: M): number => a.reduce((s, row, i) => s + row[i], 0);
const kron = (a: M, b: M): M =>
  a.flatMap((ra) => b.map((rb) => ra.flatMap((x) => rb.map((y) => x * y))));
const outer = (v: number[]): M => v.map((x) => v.map((y) => x * y));
/** Tr over the second qubit of a 4x4 matrix, basis order 00, 01, 10, 11. */
const traceOutQubit1 = (r: M): M => [0, 1].map((i) => [0, 1].map((k) => r[2 * i][2 * k] + r[2 * i + 1][2 * k + 1]));
/** Eigenvalues of a real symmetric 2x2 from trace and determinant. */
const eigen2 = (r: M): number[] => {
  const t = r[0][0] + r[1][1];
  const det = r[0][0] * r[1][1] - r[0][1] * r[1][0];
  const root = Math.sqrt(t * t - 4 * det);
  return [(t + root) / 2, (t - root) / 2];
};
const entropyBits = (ps: number[]): number => ps.reduce((s, p) => (p > 1e-15 ? s - p * Math.log2(p) : s), 0);

const X: M = [[0, 1], [1, 0]];
const I: M = [[1, 0], [0, 1]];
const spin = (t: number): M => [[Math.cos(t), Math.sin(t)], [Math.sin(t), -Math.cos(t)]];
const h = Math.SQRT1_2;
const phiPlus = outer([h, 0, 0, h]);
const E = (a: number, b: number): number => tr(mul(phiPlus, kron(spin(a), spin(b))));

const oracle: Record<string, () => number> = {
  // Tr(rho^2) for rho = diag(0.8, 0.2)
  "biased-mixture-purity": () => {
    const rho: M = [[0.8, 0], [0, 0.2]];
    return tr(mul(rho, rho));
  },
  // <psi|X (x) I|psi> on cos(0.3)|00> + sin(0.3)|11>
  "defining-requirement-x-check": () =>
    tr(mul(outer([Math.cos(0.3), 0, 0, Math.sin(0.3)]), kron(X, I))),
  // S = -sum p log2 p for p = (0.6, 0.4)
  "entropy-of-sixty-forty-mixture": () => entropyBits([0.6, 0.4]),
  // Tr(rho X) for rho = |-><-|
  "minus-state-x-expectation-via-rho": () => tr(mul(outer([h, -h]), X)),
  // S of the eigenvalues (from trace and determinant) of [[0.6, 0.48], [0.48, 0.4]]
  "near-pure-entropy-calculation": () => entropyBits(eigen2([[0.6, 0.48], [0.48, 0.4]])),
  // Tr(rho_A^2) after summing |Psi-><Psi-| over qubit 1
  "psi-minus-purity-via-identity": () => {
    const rhoA = traceOutQubit1(outer([0, h, -h, 0]));
    return tr(mul(rhoA, rhoA));
  },
  // E(0.9, 0.9) = Tr[Phi+ (M(0.9) (x) M(0.9))]
  "same-axis-perfect-correlation": () => E(0.9, 0.9),
  // S = E(a,b) + E(a,b') + E(a',b) - E(a',b') with a = b = 0, a' = b' = pi/2
  "same-settings-chsh-value": () =>
    E(0, 0) + E(0, Math.PI / 2) + E(Math.PI / 2, 0) - E(Math.PI / 2, Math.PI / 2),
};

const LESSONS = [
  "from-state-vectors-to-density-matrices",
  "partial-trace-and-reduced-states",
  "pure-states-and-mixed-states",
  "purity-entropy-and-information",
  "the-chsh-inequality",
  "why-entangled-subsystems-are-mixed",
].map((slug) => `quantum-computing/entanglement-and-measurement/${slug}`);

describe("oracle: entanglement-and-measurement-2 numeric answers", () => {
  it("covers every numeric problem attached to the chunk's lessons", () => {
    const numeric = LESSONS.flatMap((lesson) => getProblemsForLesson(lesson))
      .filter((problem) => problem.answer.type === "numeric")
      .map((problem) => problem.meta.slug)
      .sort();
    expect(numeric).toEqual(Object.keys(oracle).sort());
  });

  it.each(Object.keys(oracle))("%s matches the first-principles value", (slug) => {
    const answer = getProblem(slug)?.answer;
    if (answer?.type !== "numeric") throw new Error(`${slug} is not a numeric problem in the registry`);
    const allowed =
      answer.toleranceType === "relative" ? Math.abs(answer.value) * answer.tolerance : answer.tolerance;
    expect(Math.abs(oracle[slug]() - answer.value)).toBeLessThanOrEqual(allowed);
  });
});
