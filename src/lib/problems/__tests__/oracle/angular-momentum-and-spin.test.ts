/**
 * Oracle for the numeric problems of Angular Momentum & Spin. Every answer is
 * recomputed here from explicit spin-1/2 matrices and tensor products (spin j
 * is the symmetric part of 2j spins), without the src/lib/quantum helpers the
 * problem files use, and compared within the problem's own tolerance.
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

type C = [number, number];
type M = C[][];

const zeros = (rows: number, cols: number): M =>
  Array.from({ length: rows }, () => Array.from({ length: cols }, (): C => [0, 0]));
const add = (a: M, b: M, s: C = [1, 0]): M =>
  a.map((row, i) =>
    row.map(([re, im], j): C => [re + s[0] * b[i][j][0] - s[1] * b[i][j][1], im + s[0] * b[i][j][1] + s[1] * b[i][j][0]])
  );
const mul = (a: M, b: M): M =>
  a.map((row) =>
    b[0].map((_, j): C =>
      row.reduce<C>(
        ([re, im], [x, y], k) => [re + x * b[k][j][0] - y * b[k][j][1], im + x * b[k][j][1] + y * b[k][j][0]],
        [0, 0]
      )
    )
  );
const kron = (a: M, b: M): M =>
  a.flatMap((ra) =>
    b.map((rb) => ra.flatMap(([x, y]) => rb.map(([u, v]): C => [x * u - y * v, x * v + y * u])))
  );

/** Spin-1/2 operators in units of hbar, basis (up, down). */
const I2: M = [[[1, 0], [0, 0]], [[0, 0], [1, 0]]];
const SX: M = [[[0, 0], [0.5, 0]], [[0.5, 0], [0, 0]]];
const SY: M = [[[0, 0], [0, -0.5]], [[0, 0.5], [0, 0]]];
const SZ: M = [[[0.5, 0], [0, 0]], [[0, 0], [-0.5, 0]]];
const SPLUS: M = add(SX, SY, [0, 1]);

/** Sum over n spins of `op` on one spin, identity on the rest. */
function total(op: M, n: number): M {
  let sum = zeros(2 ** n, 2 ** n);
  for (let site = 0; site < n; site++) {
    let term: M = [[[1, 0]]];
    for (let k = 0; k < n; k++) term = kron(term, k === site ? op : I2);
    sum = add(sum, term);
  }
  return sum;
}

describe("oracle: angular momentum and spin", () => {
  it("covers every numeric problem in the course", () => {
    const slugs = getAllProblems()
      .filter((p) => p.meta.course === "angular-momentum-and-spin" && p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(slugs).toEqual([
      "j-raising-operator-top-state",
      "jx-jy-commutator-j2",
      "l-equals-2-degeneracy-count",
      "sequential-sg-joint-probability",
      "spin-squared-eigenvalue",
      "triplet-up-jz-eigenvalue",
      "y00-normalization-check",
    ]);
  });

  it("j-raising-operator-top-state", () => {
    // |3/2,3/2> = |up up up>; norm of (sum of s+) applied to it, i.e. of column 0.
    const jPlus = total(SPLUS, 3);
    expectAnswer("j-raising-operator-top-state", Math.sqrt(jPlus.reduce((acc, row) => acc + row[0][0] ** 2 + row[0][1] ** 2, 0)));
    // Control, so that a zero operator cannot pass: one rung down the norm is sqrt(3).
    // |3/2,1/2> = (|uud> + |udu> + |duu>)/sqrt(3), basis indices 1, 2 and 4.
    const oneDown = jPlus.map((row) => (row[1][0] + row[2][0] + row[4][0]) / Math.sqrt(3));
    expect(Math.hypot(...oneDown)).toBeCloseTo(Math.sqrt(3), 12);
  });

  it("jx-jy-commutator-j2", () => {
    // |2,2> = |up up up up>; the (0,0) entry of JxJy - JyJx - iJz.
    const [x, y, z] = [SX, SY, SZ].map((op) => total(op, 4));
    const difference = add(add(mul(x, y), mul(y, x), [-1, 0]), z, [0, -1]);
    expectAnswer("jx-jy-commutator-j2", Math.hypot(...difference[0][0]));
    expect(z[0][0][0]).toBeCloseTo(2, 12);
    // Both sides are nonzero on this entry, so the difference vanishing means something.
    expect(add(mul(x, y), mul(y, x), [-1, 0])[0][0][1]).toBeCloseTo(2, 12);
  });

  it("l-equals-2-degeneracy-count", () => {
    // Size of each multiplet l < n = 3, read off 2l spin-1/2s as the trace of the
    // projector onto J^2 = l(l+1), which occurs there exactly once.
    let states = 0;
    for (let l = 0; l < 3; l++) {
      const dim = 4 ** l;
      const identity = zeros(dim, dim);
      for (let i = 0; i < dim; i++) identity[i][i] = [1, 0];
      const squared = [SX, SY, SZ]
        .map((op) => (l === 0 ? zeros(1, 1) : total(op, 2 * l)))
        .reduce((sum, c) => add(sum, mul(c, c)), zeros(dim, dim));
      let projector = identity;
      for (let other = 0; other < l; other++) {
        const gap = l * (l + 1) - other * (other + 1);
        const shifted = add(squared, identity, [-other * (other + 1), 0]);
        projector = mul(projector, shifted.map((row) => row.map(([re, im]): C => [re / gap, im / gap])));
      }
      states += projector.reduce((acc, row, i) => acc + row[i][0], 0);
    }
    expectAnswer("l-equals-2-degeneracy-count", states);
  });

  it("sequential-sg-joint-probability", () => {
    // Tr(K rho K†) with K = P(up z) P(+x) P(down z) and rho = I/2.
    const up = add(I2, SZ, [2, 0]).map((row) => row.map(([re, im]): C => [re / 2, im / 2]));
    const down = add(I2, SZ, [-2, 0]).map((row) => row.map(([re, im]): C => [re / 2, im / 2]));
    const plus = add(I2, SX, [2, 0]).map((row) => row.map(([re, im]): C => [re / 2, im / 2]));
    const k = mul(up, mul(plus, down));
    const probability = k.flat().reduce((acc, [re, im]) => acc + re * re + im * im, 0) / 2;
    expectAnswer("sequential-sg-joint-probability", probability);
  });

  it("spin-squared-eigenvalue", () => {
    // Diagonal entry of sx^2 + sy^2 + sz^2 (a multiple of the identity).
    const s2 = add(add(mul(SX, SX), mul(SY, SY)), mul(SZ, SZ));
    expectAnswer("spin-squared-eigenvalue", s2[0][0][0]);
    expectAnswer("spin-squared-eigenvalue", s2[1][1][0]);
  });

  it("triplet-up-jz-eigenvalue", () => {
    // Jz = sz x I + I x sz acting on |up up> (basis index 0).
    expectAnswer("triplet-up-jz-eigenvalue", total(SZ, 2)[0][0][0]);
  });

  it("y00-normalization-check", () => {
    // Midpoint rule for (1/4pi) * 2pi * integral of sin(theta) over [0, pi].
    const n = 2000;
    const dTheta = Math.PI / n;
    let integral = 0;
    for (let i = 0; i < n; i++) integral += (1 / (4 * Math.PI)) * 2 * Math.PI * Math.sin((i + 0.5) * dTheta) * dTheta;
    expectAnswer("y00-normalization-check", integral);
  });
});
