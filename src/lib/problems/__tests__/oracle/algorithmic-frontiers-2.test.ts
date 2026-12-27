import { describe, expect, it } from "vitest";
import { getProblem } from "../../registry";

/** Independent recomputation of the numeric answers in chunk algorithmic-frontiers-2. */

const CHUNK_SLUGS = [
  "amplitude-estimation-grover-iterate-probability",
  "amplitude-estimation-qpe-free-scaling-mc",
  "capstone-toolbox-honest-unification-mc",
  "capstone-toolbox-trotter-steps-t10",
  "linear-systems-polynomial-degree-for-target-epsilon",
  "linear-systems-readout-vs-full-vector",
];

type Mat = number[][];

const mul = (a: Mat, b: Mat): Mat =>
  a.map((row) => b[0].map((_, j) => row.reduce((sum, v, k) => sum + v * b[k][j], 0)));
const add = (a: Mat, b: Mat, s = 1): Mat => a.map((row, i) => row.map((v, j) => v + s * b[i][j]));
const kron = (a: Mat, b: Mat): Mat =>
  a.flatMap((ra) => b.map((rb) => ra.flatMap((x) => rb.map((y) => x * y))));

function storedAnswer(slug: string): { value: number; tolerance: number } {
  const problem = getProblem(slug);
  if (!problem || problem.answer.type !== "numeric") throw new Error(`no numeric problem ${slug}`);
  return { value: problem.answer.value, tolerance: problem.answer.tolerance ?? 0 };
}

function expectAnswer(slug: string, computed: number) {
  const { value, tolerance } = storedAnswer(slug);
  expect(Math.abs(computed - value)).toBeLessThanOrEqual(tolerance);
}

describe("oracle: algorithmic-frontiers-2", () => {
  it("covers every numeric problem in the chunk", () => {
    const numeric = CHUNK_SLUGS.filter((slug) => getProblem(slug)?.meta.problemType === "numeric");
    expect(numeric).toEqual([
      "amplitude-estimation-grover-iterate-probability",
      "capstone-toolbox-trotter-steps-t10",
      "linear-systems-polynomial-degree-for-target-epsilon",
    ]);
  });

  it("Grover iterate probability at theta = pi/12, m = 2", () => {
    // Q = (2|psi><psi| - I) S_chi as an explicit 2x2 matrix, P = |<good|Q^2|psi>|^2
    const theta = Math.PI / 12;
    const psi = [Math.cos(theta), Math.sin(theta)];
    const diffusion: Mat = psi.map((x, i) => psi.map((y, j) => 2 * x * y - (i === j ? 1 : 0)));
    const oracle: Mat = [
      [1, 0],
      [0, -1],
    ];
    const q = mul(diffusion, oracle);
    const out = mul(mul(q, q), [[psi[0]], [psi[1]]]);
    expectAnswer("amplitude-estimation-grover-iterate-probability", out[1][0] ** 2);
  });

  it("first-order Trotter steps at t = 10", () => {
    // n = ceil(t^2 ||AB - BA||_F / (2 eps)), A = ZZ, B = XI + IX, built as 4x4 matrices
    const I: Mat = [
      [1, 0],
      [0, 1],
    ];
    const X: Mat = [
      [0, 1],
      [1, 0],
    ];
    const Z: Mat = [
      [1, 0],
      [0, -1],
    ];
    const A = kron(Z, Z);
    const B = add(kron(X, I), kron(I, X));
    const comm = add(mul(A, B), mul(B, A), -1);
    const norm = Math.sqrt(comm.flat().reduce((sum, v) => sum + v * v, 0));
    expectAnswer("capstone-toolbox-trotter-steps-t10", Math.ceil((10 ** 2 * norm) / (2 * 0.001)));
  });

  it("degree estimate kappa ln(1/eps) for A = [[3,1],[1,3]]", () => {
    // kappa from the roots of lambda^2 - tr lambda + det; degree = ceil(kappa ln(1/eps))
    const A: Mat = [
      [3, 1],
      [1, 3],
    ];
    const trace = A[0][0] + A[1][1];
    const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    const root = Math.sqrt(trace * trace - 4 * det);
    const kappa = (trace + root) / (trace - root);
    expectAnswer("linear-systems-polynomial-degree-for-target-epsilon", Math.ceil(kappa * -Math.log(0.001)));
  });

  it("degree 13 already meets 1e-3 for c = 1/(2 kappa), as the worked solution says", () => {
    // Chebyshev interpolant of c/sqrt(y) in y = x^2 on [1/4, 1], times x: an odd polynomial
    const c = 0.25;
    const n = 7; // degree 6 in x^2, so degree 13 in x
    const nodes = Array.from({ length: n }, (_, k) => 0.625 + 0.375 * Math.cos((Math.PI * (2 * k + 1)) / (2 * n)));
    const f = (y: number) => c / y; // c/x = x * (c/x^2)
    const q = (y: number) =>
      nodes.reduce(
        (sum, yk, k) => sum + f(yk) * nodes.reduce((p, yj, j) => (j === k ? p : (p * (y - yj)) / (yk - yj)), 1),
        0,
      );
    let onRange = 0;
    let everywhere = 0;
    for (let i = 0; i <= 2000; i++) {
      const x = i / 2000;
      const p = x * q(x * x);
      everywhere = Math.max(everywhere, Math.abs(p));
      if (x >= 0.5) onRange = Math.max(onRange, Math.abs(p - c / x));
    }
    expect(onRange).toBeLessThan(0.001);
    expect(everywhere).toBeLessThanOrEqual(1);
  });
});
