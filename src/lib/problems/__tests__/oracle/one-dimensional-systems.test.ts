import { describe, expect, it } from "vitest";
import { getAllProblems, getProblem } from "../../registry";

function numericAnswer(slug: string) {
  const problem = getProblem(slug);
  if (!problem || problem.answer.type !== "numeric") throw new Error(`numeric problem missing: ${slug}`);
  return problem.answer;
}

/**
 * Asserts the stored answer equals the recomputed one to four decimal places.
 * The problem's own tolerance is a grading band for a reader, far too wide to
 * catch a wrong key (10% of the answer for the step reflection).
 */
function expectStored(slug: string, recomputed: number) {
  expect(numericAnswer(slug).value).toBeCloseTo(recomputed, 4);
}

/** Root of f in [lo, hi] by bisection; f must change sign across the bracket. */
function root(f: (x: number) => number, lo: number, hi: number): number {
  const fLo = f(lo);
  if (Math.sign(fLo) === Math.sign(f(hi))) throw new Error("bracket has no sign change");
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (Math.sign(f(mid)) === Math.sign(fLo)) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

type Wave = { re: number; im: number; dre: number; dim: number };

/**
 * RK4 integration of psi'' = 2 (V - E) psi (hbar = m = 1) over a region of
 * constant V, from the right end of the region back to its left end.
 */
function integrateLeft(wave: Wave, v: number, energy: number, length: number, steps = 2000): Wave {
  const q = 2 * (v - energy);
  const h = -length / steps;
  const deriv = (s: number[]) => [s[2], s[3], q * s[0], q * s[1]];
  let s = [wave.re, wave.im, wave.dre, wave.dim];
  for (let i = 0; i < steps; i++) {
    const a = deriv(s);
    const b = deriv(s.map((y, j) => y + (h / 2) * a[j]));
    const c = deriv(s.map((y, j) => y + (h / 2) * b[j]));
    const d = deriv(s.map((y, j) => y + h * c[j]));
    s = s.map((y, j) => y + (h / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j]));
  }
  return { re: s[0], im: s[1], dre: s[2], dim: s[3] };
}

/**
 * Splits psi at x = 0 (V = 0 to the left) into A e^{ikx} + B e^{-ikx} and
 * returns |B/A|^2 and 1/|A|^2: 2A = psi + psi'/(ik), 2B = psi - psi'/(ik).
 */
function incidentAndReflected(w: Wave, k: number) {
  const a2 = ((w.re + w.dim / k) ** 2 + (w.im - w.dre / k) ** 2) / 4;
  const b2 = ((w.re - w.dim / k) ** 2 + (w.im + w.dre / k) ** 2) / 4;
  return { reflection: b2 / a2, inverseIncident: 1 / a2 };
}

/** Barrier of height v0 on [0, L]: start from a unit outgoing wave at x = L and integrate back. */
function barrier(energy: number, v0: number, width: number) {
  const k = Math.sqrt(2 * energy);
  const outgoing: Wave = { re: 1, im: 0, dre: 0, dim: k };
  const { reflection, inverseIncident } = incidentAndReflected(integrateLeft(outgoing, v0, energy, width), k);
  return { reflection, transmission: inverseIncident };
}

/** Even-parity finite-well energy by shooting: psi(0)=1, psi'(0)=0, then psi'(a) = -kappa psi(a). */
function groundEnergy(a: number, v0: number): number {
  const mismatch = (energy: number) => {
    // Even psi satisfies psi(-x) = psi(x), so integrating from 0 to -a gives psi'(-a) = +kappa psi(-a).
    const w = integrateLeft({ re: 1, im: 0, dre: 0, dim: 0 }, -v0, energy, a, 800);
    return w.dre - Math.sqrt(-2 * energy) * w.re;
  };
  // Scan upward from the floor so the bracket holds the lowest root only.
  const step = v0 / 200;
  let lo = -v0 + step / 100;
  while (Math.sign(mismatch(lo + step)) === Math.sign(mismatch(lo))) lo += step;
  return root(mismatch, lo, lo + step);
}

describe("oracle: one-dimensional-systems numeric problems", () => {
  it("covers every numeric problem in the chunk", () => {
    const numeric = getAllProblems()
      .filter((p) => p.meta.course === "one-dimensional-systems" && p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(numeric).toEqual([
      "barrier-transmission-calculation",
      "energy-above-well-floor",
      "finite-well-ground-state-calculation",
      "second-resonant-width",
      "step-scattering-calculation",
      "tangent-branch-divergence-point",
    ]);
  });

  it("barrier-transmission-calculation", () => {
    // T = 1/|A|^2 from integrating the Schroedinger equation through the barrier (E=6, V0=3, L=1)
    const { reflection, transmission } = barrier(6, 3, 1);
    expect(reflection + transmission).toBeCloseTo(1, 8);
    expectStored("barrier-transmission-calculation", transmission);
  });

  it("energy-above-well-floor", () => {
    // E + V0 with E found by shooting (a=1, V0=5)
    const energy = groundEnergy(1, 5);
    expect(energy).toBeCloseTo(-4.2964, 4);
    expectStored("energy-above-well-floor", energy + 5);
  });

  it("finite-well-ground-state-calculation", () => {
    // lowest E with an even, decaying solution (a=2, V0=3), by shooting
    expectStored("finite-well-ground-state-calculation", groundEnergy(2, 3));
  });

  it("second-resonant-width", () => {
    // second L > 0 at which the reflected amplitude vanishes (E=5, V0=2): minimise R near each dip
    const minima: number[] = [];
    const r = (width: number) => barrier(5, 2, width).reflection;
    for (let width = 0.1; width < 3.5 && minima.length < 2; width += 0.05) {
      if (r(width) < r(width - 0.05) && r(width) < r(width + 0.05)) {
        let lo = width - 0.05;
        let hi = width + 0.05;
        for (let i = 0; i < 40; i++) {
          const m1 = lo + (hi - lo) / 3;
          const m2 = hi - (hi - lo) / 3;
          if (r(m1) < r(m2)) hi = m2;
          else lo = m1;
        }
        minima.push((lo + hi) / 2);
      }
    }
    expect(r(minima[1])).toBeLessThan(1e-10);
    expectStored("second-resonant-width", minima[1]);
  });

  it("step-scattering-calculation", () => {
    // match psi = e^{ik2 x} at x=0 to A e^{ik1 x} + B e^{-ik1 x}; R = |B/A|^2 (E=8, V0=2)
    const k2 = Math.sqrt(2 * (8 - 2));
    const { reflection, inverseIncident } = incidentAndReflected({ re: 1, im: 0, dre: 0, dim: k2 }, Math.sqrt(2 * 8));
    const transmission = (k2 / Math.sqrt(2 * 8)) * inverseIncident;
    expect(reflection + transmission).toBeCloseTo(1, 12);
    expectStored("step-scattering-calculation", reflection);
  });

  it("tangent-branch-divergence-point", () => {
    // k tan(2k) diverges at the first zero of cos(2k)
    expectStored("tangent-branch-divergence-point", root((k) => Math.cos(2 * k), 0.1, 1.5));
  });
});
