/**
 * Oracle for the numeric problems of Symmetry, Scattering & Semiclassical
 * Methods. Every answer is recomputed here with plain arithmetic, small explicit
 * matrices or direct numerical integration, without the src/lib/quantum helpers
 * the problem files use, and compared within the problem's own tolerance.
 */
import { describe, expect, it } from "vitest";
import { getAllProblems, getProblem } from "../../registry";
import type { NumericProblem } from "../../types";

const COURSE = "symmetry-scattering-and-semiclassical-methods";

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

/** Midpoint rule for <1/r^3> = integral of R(r)^2 / r dr, in Bohr radii. */
function inverseCube(radial: (r: number) => number): number {
  const steps = 200000;
  const dr = 150 / steps;
  let total = 0;
  for (let i = 0; i < steps; i++) {
    const r = (i + 0.5) * dr;
    total += (radial(r) ** 2 / r) * dr;
  }
  return total;
}
const r21 = (r: number) => (r * Math.exp(-r / 2)) / (2 * Math.sqrt(6));
const r31 = (r: number) => (8 / (27 * Math.sqrt(6))) * r * (1 - r / 6) * Math.exp(-r / 3);

/**
 * np spin-orbit splitting in eV: H' = (alpha^2 / 2) <r^-3> L.S in hartree, and
 * L.S takes the values +1/2 (j = 3/2) and -1 (j = 1/2) for l = 1.
 */
function pSplitting(radial: (r: number) => number): number {
  const alpha = 1 / 137;
  return 2 * 13.6 * ((alpha * alpha) / 2) * inverseCube(radial) * (0.5 - -1);
}

/** Berry phase = minus the summed overlap arguments around the discretized loop. */
function loopPhase(theta: number, steps = 20000): number {
  const c2 = Math.cos(theta / 2) ** 2;
  const s2 = Math.sin(theta / 2) ** 2;
  const d = (2 * Math.PI) / steps;
  // <psi(phi)|psi(phi+d)> = c^2 + s^2 e^{id}, the same at every step.
  return -steps * Math.atan2(s2 * Math.sin(d), c2 + s2 * Math.cos(d));
}

/** s-wave hard-sphere phase shift from RK4 on u'' = -k^2 u with u(a) = 0, a = 1. */
function hardSpherePhase(k: number): number {
  const steps = 4000;
  const h = 5 / steps;
  let u = 0;
  let v = 1;
  for (let i = 0; i < steps; i++) {
    const k1u = v;
    const k1v = -k * k * u;
    const k2u = v + (h / 2) * k1v;
    const k2v = -k * k * (u + (h / 2) * k1u);
    const k3u = v + (h / 2) * k2v;
    const k3v = -k * k * (u + (h / 2) * k2u);
    const k4u = v + h * k3v;
    const k4v = -k * k * (u + h * k3u);
    u += (h / 6) * (k1u + 2 * k2u + 2 * k3u + k4u);
    v += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
  }
  // u = sin(kr + delta) at r = 6, delta taken mod pi.
  const delta = Math.atan2(k * u, v) - k * 6;
  return delta - Math.PI * Math.round(delta / Math.PI);
}

/** <j m'| J_minus |j m> = sqrt(j(j+1) - m(m-1)). */
const lower = (j: number, m: number) => Math.sqrt(j * (j + 1) - m * (m - 1));

/** J- = J1- + J2- applied twice to |1,1>|1/2,1/2>, normalized; returns the amplitudes by (m1, m2). */
function coupledThreeHalvesMinusHalf(): Map<string, number> {
  let state = new Map<string, number>([["1,0.5", 1]]);
  for (let step = 0; step < 2; step++) {
    const next = new Map<string, number>();
    for (const [key, amp] of state) {
      const [m1, m2] = key.split(",").map(Number);
      if (m1 > -1) next.set(`${m1 - 1},${m2}`, (next.get(`${m1 - 1},${m2}`) ?? 0) + amp * lower(1, m1));
      if (m2 > -0.5) next.set(`${m1},${m2 - 1}`, (next.get(`${m1},${m2 - 1}`) ?? 0) + amp * lower(0.5, m2));
    }
    const norm = Math.hypot(...next.values());
    state = new Map([...next].map(([key, amp]) => [key, amp / norm]));
  }
  return state;
}

/** <2 m'| T_q |2 m> for the vector operator T = J, the simplest rank-1 tensor. */
function vectorElement(mPrime: number, q: number, m: number): number {
  if (mPrime !== m + q) return 0;
  if (q === 0) return m;
  const ladder = Math.sqrt(6 - m * (m + q));
  return (q === 1 ? -ladder : ladder) / Math.SQRT2;
}

describe(`oracle: ${COURSE}`, () => {
  it("covers every numeric problem in the course", () => {
    const slugs = getAllProblems()
      .filter((p) => p.meta.course === COURSE && p.answer.type === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(slugs).toEqual(
      [
        "2p-to-3p-splitting-ratio",
        "3p-spin-orbit-splitting",
        "berry-phase-at-90-degrees",
        "cg-coefficient-value",
        "coherent-state-mean-photon-number",
        "cross-section-ratio-at-ka-1",
        "dynamical-equals-geometric-phase-duration",
        "hard-sphere-cross-section-at-ka-half",
        "j1-j1-top-multiplet-size",
        "squeezed-state-delta-x-at-r-1",
      ].sort()
    );
  });

  it("2p to 3p splitting ratio from numerically integrated radial functions", () => {
    expectAnswer("2p-to-3p-splitting-ratio", pSplitting(r21) / pSplitting(r31));
  });

  it("3p spin-orbit splitting", () => {
    expectAnswer("3p-spin-orbit-splitting", pSplitting(r31));
  });

  it("Berry phase on the equator from the discretized loop", () => {
    expectAnswer("berry-phase-at-90-degrees", loopPhase(Math.PI / 2));
  });

  it("Clebsch-Gordan coefficient by lowering the stretched state twice", () => {
    expectAnswer("cg-coefficient-value", coupledThreeHalvesMinusHalf().get("0,-0.5")!);
  });

  it("<N^2> from the Poisson sum at alpha = 2", () => {
    let p = Math.exp(-4);
    let total = 0;
    for (let n = 1; n < 80; n++) {
      p *= 4 / n;
      total += n * n * p;
    }
    // The stored tolerance is 0, so round away the floating-point error of the sum.
    expectAnswer("coherent-state-mean-photon-number", Math.round(total * 1e9) / 1e9);
  });

  it("s-wave cross section over 4 pi a^2 at ka = 1", () => {
    const delta = hardSpherePhase(1);
    // sigma_0 / (4 pi a^2) = sin^2(delta) / (ka)^2
    expectAnswer("cross-section-ratio-at-ka-1", Math.sin(delta) ** 2);
  });

  it("duration at which omega0 T / 2 equals the 60 degree Berry phase", () => {
    // |E| = omega0 / 2 for H = -(omega0 / 2) n.sigma with omega0 = 1.
    expectAnswer("dynamical-equals-geometric-phase-duration", Math.abs(loopPhase(Math.PI / 3)) / 0.5);
  });

  it("first ka at which the s-wave reaches half of 4 pi / k^2", () => {
    let lo = 0.1;
    let hi = 1.5;
    for (let i = 0; i < 50; i++) {
      const mid = (lo + hi) / 2;
      if (Math.sin(hardSpherePhase(mid)) ** 2 < 0.5) lo = mid;
      else hi = mid;
    }
    expectAnswer("hard-sphere-cross-section-at-ka-half", lo);
  });

  it("(m, q) pairs passing Delta m = q inside j = 2", () => {
    const ladder = [-2, -1, 0, 1, 2];
    const pairs = ladder.flatMap((m) => [-1, 0, 1].map((q) => ({ m, q })));
    const allowed = pairs.filter(({ m, q }) => ladder.includes(m + q));
    expectAnswer("j1-j1-top-multiplet-size", allowed.length);
    // One allowed pair, m = q = 0, still vanishes: <2 0; 1 0 | 2 0> = 0.
    expect(allowed.filter(({ m, q }) => vectorElement(m + q, q, m) !== 0)).toHaveLength(12);
  });

  it("squeezed vacuum position spread at r = 1 from its Fock coefficients", () => {
    const r = 1;
    // c_{2n} = (-tanh r)^n sqrt((2n)!) / (2^n n!) / sqrt(cosh r)
    const c: number[] = [1 / Math.sqrt(Math.cosh(r))];
    for (let n = 1; n < 400; n++) c.push(c[n - 1] * -Math.tanh(r) * Math.sqrt((2 * n - 1) / (2 * n)));
    let number = 0;
    let aSquared = 0;
    for (let n = 0; n < c.length; n++) {
      number += 2 * n * c[n] ** 2;
      if (n + 1 < c.length) aSquared += c[n] * c[n + 1] * Math.sqrt((2 * n + 1) * (2 * n + 2));
    }
    // <x^2> = (2<N> + 1 + 2<a^2>) / 2 with x = (a + a^dagger) / sqrt 2
    expectAnswer("squeezed-state-delta-x-at-r-1", Math.sqrt((2 * number + 1 + 2 * aSquared) / 2));
  });
});
