/**
 * Oracle for the numeric problems of Hilbert Space & Spectral Theory. Every
 * answer is recomputed here by quadrature, shooting or explicit matrices,
 * without the src/lib/quantum helpers the problem files use, and compared
 * within the problem's own tolerance.
 */
import { describe, expect, it } from "vitest";
import { getAllProblems, getProblem } from "../../registry";
import type { NumericProblem } from "../../types";

const COURSE = "hilbert-space-and-spectral-theory";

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

/** Midpoint quadrature of f over [a, b]. */
function integrate(f: (x: number) => number, a: number, b: number, n = 200000): number {
  const h = (b - a) / n;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += f(a + (i + 0.5) * h);
  return sum * h;
}

/** y(a) for -y''/2 = E y with y(-a) = 0, y'(-a) = 1, by RK4. `trace` collects y at every node. */
function shoot(energy: number, a: number, steps = 4000, trace?: number[]): number {
  const h = (2 * a) / steps;
  trace?.push(0);
  let y = 0;
  let v = 1;
  for (let i = 0; i < steps; i++) {
    const k1y = v;
    const k1v = -2 * energy * y;
    const k2y = v + (h / 2) * k1v;
    const k2v = -2 * energy * (y + (h / 2) * k1y);
    const k3y = v + (h / 2) * k2v;
    const k3v = -2 * energy * (y + (h / 2) * k2y);
    const k4y = v + h * k3v;
    const k4v = -2 * energy * (y + h * k3y);
    y += (h / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
    v += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    trace?.push(y);
  }
  return y;
}

/** The n-th Dirichlet eigenvalue on (-a, a): n-th sign change of shoot(E), then bisection. */
function wellLevel(n: number, a: number): number {
  const step = 0.01;
  let found = 0;
  let lo = step;
  while (lo < 100) {
    let hi = lo + step;
    if (Math.sign(shoot(lo, a, 800)) !== Math.sign(shoot(hi, a, 800))) {
      found++;
      if (found === n) {
        const signLo = Math.sign(shoot(lo, a));
        for (let i = 0; i < 40; i++) {
          const mid = (lo + hi) / 2;
          if (Math.sign(shoot(mid, a)) === signLo) lo = mid;
          else hi = mid;
        }
        return (lo + hi) / 2;
      }
    }
    lo += step;
  }
  throw new Error(`level ${n} not found`);
}

/** Normalized overlap of two Dirichlet states obtained by shooting, not from the sine formula. */
function wellOverlap(m: number, n: number, a: number): number {
  const [u, v] = [m, n].map((level) => {
    const trace: number[] = [];
    shoot(wellLevel(level, a), a, 4000, trace);
    return trace;
  });
  const dot = (f: number[], g: number[]) => f.reduce((sum, value, i) => sum + value * g[i], 0);
  return dot(u, v) / Math.sqrt(dot(u, u) * dot(v, v));
}

const CHECKS: Record<string, () => number> = {
  // D_L(0) = (1/2 pi) * integral over [-L, L] of e^(i 0 x) dx, with L = 50.
  "dirichlet-kernel-peak-height": () => integrate(() => 1 / (2 * Math.PI), -50, 50),
  // Third Dirichlet eigenvalue of -y''/2 = E y on (-1, 1), by shooting.
  "fourth-rung-of-the-ladder": () => wellLevel(3, 1),
  // G = A e^(ik|x|) with G'(0+) - G'(0-) = 2, k = sqrt(16); the jump of e^(ik|x|) is taken numerically.
  "free-particle-greens-function-magnitude": () => {
    const k = Math.sqrt(2 * 8);
    const h = 1e-6;
    // one-sided derivatives of cos(k|x|) + i sin(k|x|) at 0
    const jumpRe = (2 * (Math.cos(k * h) - 1)) / h;
    const jumpIm = (2 * Math.sin(k * h)) / h;
    return 2 / Math.hypot(jumpRe, jumpIm);
  },
  // Quadrature of e^(-2x) over [0, 40]; the neglected tail is below 1e-34.
  "half-line-deficiency-normalization": () => integrate((x) => Math.exp(-2 * x), 0, 40),
  // Second and fourth Dirichlet states of -y''/2 = E y on (-1, 1), each found by shooting, then overlapped.
  "infinite-well-orthogonality-check": () => wellOverlap(2, 4, 1),
  // Lowest Dirichlet eigenvalue of -y''/2 = E y on (-1.5, 1.5), by shooting.
  "infinite-well-pole-location": () => wellLevel(1, 1.5),
  // <psi|E(1.5)|psi> with E(1.5) the diagonal projector onto eigenvalues <= 1.5 of diag(1,1,2).
  "pvm-outcome-probability": () => {
    const eigenvalues = [1, 1, 2];
    const psi = eigenvalues.map(() => 1 / Math.sqrt(3));
    return eigenvalues.reduce((sum, value, i) => sum + (value <= 1.5 ? psi[i] ** 2 : 0), 0);
  },
};

describe(`oracle: ${COURSE}`, () => {
  it("covers every numeric problem in the course", () => {
    const slugs = getAllProblems()
      .filter((p) => p.meta.course === COURSE && p.answer.type === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(Object.keys(CHECKS).sort()).toEqual(slugs);
  });

  for (const [slug, compute] of Object.entries(CHECKS)) {
    it(slug, () => expectAnswer(slug, compute()));
  }
});
