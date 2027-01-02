/**
 * Oracle for the numeric problems of The Hydrogen Atom. Every answer is
 * recomputed here without the src/lib/quantum helpers the problem files use:
 * energies and degeneracies from a finite-difference radial Hamiltonian
 * (Sturm-sequence bisection on the tridiagonal matrix), angular momentum from
 * explicit j=1 matrices, and norms from Simpson quadrature. Each is compared
 * within the problem's own tolerance.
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

/** Hartree energy in eV (CODATA 2022), infinite nuclear mass. */
const HARTREE_EV = 27.211386;

/**
 * -u''/2 + [l(l+1)/2r^2 - 1/r] u = E u on (0, R] with u(0)=u(R)=0, atomic
 * units, second-order finite differences.
 */
const STEP = 0.02;
const POINTS = 6000; // R = 120 a0, far past the n <= 4 states

/** Number of eigenvalues below x (Sturm sequence of the tridiagonal matrix). */
function countBelow(l: number, x: number): number {
  const off2 = (0.5 / (STEP * STEP)) ** 2;
  let count = 0;
  let d = 1;
  for (let i = 1; i <= POINTS; i++) {
    const r = i * STEP;
    const diagonal = 1 / (STEP * STEP) + (l * (l + 1)) / (2 * r * r) - 1 / r;
    d = diagonal - x - (i === 1 ? 0 : off2 / d);
    if (d === 0) d = 1e-300;
    if (d < 0) count++;
  }
  return count;
}

/** The k-th (0-based) eigenvalue at angular momentum l, by bisection. */
function eigenvalue(l: number, k: number): number {
  let lo = -1;
  let hi = 0;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (countBelow(l, mid) > k) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

/** Orbital states at the level n: 2l+1 for every l with an eigenvalue at -1/2n^2. */
function degeneracy(n: number): number {
  const target = -1 / (2 * n * n);
  let states = 0;
  for (let l = 0; l <= n + 2; l++) {
    const found = countBelow(l, target + 1e-3) - countBelow(l, target - 1e-3);
    states += found * (2 * l + 1);
  }
  return states;
}

function simpson(f: (x: number) => number, a: number, b: number, n = 4000): number {
  const h = (b - a) / n;
  let sum = f(a) + f(b);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h);
  return (sum * h) / 3;
}

describe("oracle: the-hydrogen-atom numeric problems", () => {
  it("covers every numeric problem in the course", () => {
    const slugs = getAllProblems()
      .filter((p) => p.meta.course === "the-hydrogen-atom" && p.answer.type === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(slugs).toEqual([
      "balmer-alpha-transition-energy",
      "centrifugal-term-for-l-equals-2",
      "lz-l2-commutator-numerically",
      "n-equals-2-total-degeneracy",
      "n-equals-3-orbital-count",
      "psi-1s-normalization-from-factors",
    ]);
  });

  it("balmer-alpha: E(n=3) - E(n=2) from the discretised Coulomb Hamiltonian", () => {
    // l=0 eigenvalues k=1 and k=2 are n=2 and n=3.
    expectAnswer("balmer-alpha-transition-energy", (eigenvalue(0, 2) - eigenvalue(0, 1)) * HARTREE_EV);
  });

  it("centrifugal coefficient: -(1/sin t) d/dt(sin t dY/dt) / Y for Y_2^0", () => {
    const y = (t: number) => 3 * Math.cos(t) ** 2 - 1;
    const h = 1e-4;
    const t = 0.7;
    const flux = (s: number) => (Math.sin(s) * (y(s + h / 2) - y(s - h / 2))) / h;
    const coefficient = -(flux(t + h / 2) - flux(t - h / 2)) / h / Math.sin(t) / y(t);
    // The answer is a whole number and is graded exactly; the finite differences are not.
    expect(coefficient).toBeCloseTo(Math.round(coefficient), 6);
    expectAnswer("centrifugal-term-for-l-equals-2", Math.round(coefficient));
  });

  it("[Lz, L^2] for j=1: largest entry of the explicit matrix commutator", () => {
    type M = { re: number[][]; im: number[][] };
    const zero = () => [0, 1, 2].map(() => [0, 0, 0]);
    const mul = (a: M, b: M): M => {
      const out: M = { re: zero(), im: zero() };
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++)
          for (let k = 0; k < 3; k++) {
            out.re[i][j] += a.re[i][k] * b.re[k][j] - a.im[i][k] * b.im[k][j];
            out.im[i][j] += a.re[i][k] * b.im[k][j] + a.im[i][k] * b.re[k][j];
          }
      return out;
    };
    const s = Math.SQRT1_2;
    const lx: M = { re: [[0, s, 0], [s, 0, s], [0, s, 0]], im: zero() };
    const ly: M = { re: zero(), im: [[0, -s, 0], [s, 0, -s], [0, s, 0]] };
    const lz: M = { re: [[1, 0, 0], [0, 0, 0], [0, 0, -1]], im: zero() };
    const squares = [lx, ly, lz].map((m) => mul(m, m));
    const l2: M = {
      re: zero().map((row, i) => row.map((_, j) => squares.reduce((t, m) => t + m.re[i][j], 0))),
      im: zero().map((row, i) => row.map((_, j) => squares.reduce((t, m) => t + m.im[i][j], 0))),
    };
    const ab = mul(lz, l2);
    const ba = mul(l2, lz);
    let largest = 0;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        largest = Math.max(largest, Math.hypot(ab.re[i][j] - ba.re[i][j], ab.im[i][j] - ba.im[i][j]));
    expectAnswer("lz-l2-commutator-numerically", largest);
  });

  it("n=2 degeneracy: states of the discretised Hamiltonian at -1/8 hartree", () => {
    expectAnswer("n-equals-2-total-degeneracy", degeneracy(2));
  });

  it("n=3 orbital count: states of the discretised Hamiltonian at -1/18 hartree", () => {
    expectAnswer("n-equals-3-orbital-count", degeneracy(3));
  });

  it("1s norm: int 4 e^{-2r} r^2 dr times int (1/4pi) sin t dt dphi", () => {
    const radial = simpson((r) => 4 * Math.exp(-2 * r) * r * r, 0, 40);
    const angular = 2 * Math.PI * simpson((t) => Math.sin(t) / (4 * Math.PI), 0, Math.PI);
    expectAnswer("psi-1s-normalization-from-factors", radial * angular);
  });
});
