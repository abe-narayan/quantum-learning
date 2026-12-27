import { describe, expect, it } from "vitest";
import { getProblem, getProblemsForLesson } from "../../registry";

/** The five lessons of chunk mathematical-foundations-2. */
const LESSONS = [
  "mathematical-foundations-challenge",
  "probability-and-quantum-states",
  "tensor-products-and-composite-systems",
  "unitary-operators",
  "vector-spaces",
].map((slug) => `quantum-mechanics/mathematical-foundations/${slug}`);

/** A complex number as [re, im]. */
type C = [number, number];

const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const sub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const conj = (a: C): C => [a[0], -a[1]];
const abs = (a: C): number => Math.hypot(a[0], a[1]);
const sqrt = (a: C): C => {
  const r = Math.sqrt(abs(a));
  const t = Math.atan2(a[1], a[0]) / 2;
  return [r * Math.cos(t), r * Math.sin(t)];
};

/** Both roots of det(M - x I) = 0 for a 2x2 complex matrix: x = tr/2 +- sqrt(tr^2/4 - det). */
function eigenvalues(m: C[][]): [C, C] {
  const half = mul(add(m[0][0], m[1][1]), [0.5, 0]);
  const det = sub(mul(m[0][0], m[1][1]), mul(m[0][1], m[1][0]));
  const root = sqrt(sub(mul(half, half), det));
  return [add(half, root), sub(half, root)];
}

/** Rank of a set of real row vectors, by Gaussian elimination. */
function rank(rows: number[][]): number {
  const m = rows.map((r) => [...r]);
  let r = 0;
  for (let c = 0; c < m[0].length && r < m.length; c++) {
    const p = m.findIndex((row, i) => i >= r && Math.abs(row[c]) > 1e-12);
    if (p < 0) continue;
    [m[r], m[p]] = [m[p], m[r]];
    for (let i = r + 1; i < m.length; i++) {
      const f = m[i][c] / m[r][c];
      m[i] = m[i].map((x, k) => x - f * m[r][k]);
    }
    r++;
  }
  return r;
}

const unit = (n: number, i: number) => Array.from({ length: n }, (_, k) => (k === i ? 1 : 0));

/** psi with <e+|psi> = 0.6i and <e-|psi> = 0.8, written in the eigenbasis. */
const PSI: C[] = [
  [0, 0.6],
  [0.8, 0],
];

const recomputed: Record<string, () => number> = {
  // P(+1) = |<e+|psi>|^2
  "born-rule-probability": () => abs(PSI[0]) ** 2,
  // <A> = <psi|diag(+1,-1)|psi>
  "expectation-value-from-probabilities": () =>
    [1, -1].reduce((s, l, i) => s + l * mul(conj(PSI[i]), PSI[i])[0], 0),
  // dim(A x B) = rank of the 3*4 Kronecker products e_i x f_j
  "composite-system-dimension": () =>
    rank(
      [0, 1, 2].flatMap((i) => [0, 1, 2, 3].map((j) => unit(3, i).flatMap((a) => unit(4, j).map((b) => a * b))))
    ),
  // dim_R(C^3) = real rank of {z e_k : z in {1, i, 1+i}}, each vector written as (Re..., Im...)
  "real-dimension-of-complex-space": () =>
    rank(
      [0, 1, 2].flatMap((k) =>
        ([[1, 0], [0, 1], [1, 1]] as C[]).map(([re, im]) => [
          ...unit(3, k).map((x) => x * re),
          ...unit(3, k).map((x) => x * im),
        ])
      )
    ),
  // larger root for the Hermitian matrix [[2, i], [-i, 2]], which has trace 4 and determinant 3
  "synthesis-eigenvalue-from-trace-det": () =>
    Math.max(
      ...eigenvalues([
        [[2, 0], [0, 1]],
        [[0, -1], [2, 0]],
      ]).map((z) => z[0])
    ),
  // |lambda| for the unitary e^{0.4i} [[cos t, -sin t], [sin t, cos t]], t = 1.1
  "unitary-eigenvalue-modulus": () => {
    const phase: C = [Math.cos(0.4), Math.sin(0.4)];
    const c = Math.cos(1.1);
    const s = Math.sin(1.1);
    const u = [
      [c, -s],
      [s, c],
    ].map((row) => row.map((x) => mul(phase, [x, 0])));
    const [a, b] = eigenvalues(u).map(abs);
    expect(a).toBeCloseTo(b, 12);
    return a;
  },
};

describe("oracle: mathematical-foundations-2 numeric answers", () => {
  it("covers every numeric problem in the chunk", () => {
    const numeric = LESSONS.flatMap((l) => getProblemsForLesson(l))
      .filter((p) => p.answer.type === "numeric")
      .map((p) => p.meta.slug);
    expect(numeric.sort()).toEqual(Object.keys(recomputed).sort());
  });

  it.each(Object.keys(recomputed))("%s", (slug) => {
    const answer = getProblem(slug)?.answer;
    if (!answer || answer.type !== "numeric") throw new Error(`numeric problem missing: ${slug}`);
    expect(Math.abs(answer.value - recomputed[slug]())).toBeLessThanOrEqual(answer.tolerance ?? 0);
  });
});
