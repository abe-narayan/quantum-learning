import { describe, expect, it } from "vitest";
import { getAllProblems, getProblem } from "../../registry";

function numericAnswer(slug: string) {
  const problem = getProblem(slug);
  if (!problem || problem.answer.type !== "numeric") throw new Error(`numeric problem missing: ${slug}`);
  return problem.answer;
}

/** Asserts the stored answer sits within the problem's own tolerance of the recomputed one. */
function expectStored(slug: string, recomputed: number) {
  const answer = numericAnswer(slug);
  expect(Math.abs(answer.value - recomputed)).toBeLessThanOrEqual(answer.tolerance ?? 0);
}

/** Trapezoidal integral of f over [a, b]. */
function integrate(f: (x: number) => number, a: number, b: number, steps = 20000): number {
  const h = (b - a) / steps;
  let sum = (f(a) + f(b)) / 2;
  for (let i = 1; i < steps; i++) sum += f(a + i * h);
  return sum * h;
}

/** First-order probability |c_f|^2 with c_f = -i * integral_0^t V exp(i omega t') dt' (hbar = 1). */
function firstOrder(v: number, omega: number, t: number): number {
  const re = integrate((s) => v * Math.cos(omega * s), 0, t);
  const im = integrate((s) => v * Math.sin(omega * s), 0, t);
  return re * re + im * im;
}

/** |<f|exp(-iHt)|i>|^2 for H = [[0, V], [V, omega]], from its two eigenvalues (spectral decomposition). */
function exactTwoLevel(v: number, omega: number, t: number): number {
  const root = Math.sqrt(omega * omega + 4 * v * v);
  const plus = (omega + root) / 2;
  const minus = (omega - root) / 2;
  // <f|exp(-iHt)|i> = V (exp(-i plus t) - exp(-i minus t)) / (plus - minus)
  const re = (v * (Math.cos(plus * t) - Math.cos(minus * t))) / root;
  const im = (-v * (Math.sin(plus * t) - Math.sin(minus * t))) / root;
  return re * re + im * im;
}

describe("oracle: approximation-methods numeric problems", () => {
  it("covers every numeric problem in the chunk", () => {
    const numeric = getAllProblems()
      .filter((p) => p.meta.course === "approximation-methods" && p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(numeric).toEqual([
      "anharmonic-first-order-shift",
      "strong-coupling-breakdown-gap",
      "transition-probability-weak-coupling",
      "variational-energy-never-below-exact",
      "wkb-energy-for-n-equals-2",
    ]);
  });

  it("anharmonic-first-order-shift", () => {
    // E1 = lambda * integral x^4 |psi0|^2 dx, with |psi0|^2 = exp(-x^2) / sqrt(pi)
    const moment = integrate((x) => (x ** 4 * Math.exp(-x * x)) / Math.sqrt(Math.PI), -10, 10);
    expect(moment).toBeCloseTo(0.75, 10);
    expectStored("anharmonic-first-order-shift", 0.02 * moment);
  });

  it("strong-coupling-breakdown-gap", () => {
    // gap = |integral first-order amplitude|^2 - |exact amplitude from eigen-decomposition|^2
    expectStored("strong-coupling-breakdown-gap", firstOrder(0.5, 1, 3) - exactTwoLevel(0.5, 1, 3));
  });

  it("transition-probability-weak-coupling", () => {
    // P = |-i integral_0^3 0.01 exp(i t') dt'|^2
    const recomputed = firstOrder(0.01, 1, 3);
    expectStored("transition-probability-weak-coupling", recomputed);
    // The common slips must be graded wrong: sine left unsquared, and sine dropped.
    const tolerance = numericAnswer("transition-probability-weak-coupling").tolerance ?? 0;
    for (const slip of [4 * 0.0001 * Math.sin(1.5), 4 * 0.0001]) {
      expect(Math.abs(slip - recomputed)).toBeGreaterThan(tolerance);
    }
  });

  it("variational-energy-never-below-exact", () => {
    // E(s) = <T> + <V> = 1/(8 s^2) + s^2/2, scanned at s = 0.2 + 2.8 i/300, minus E0 = 1/2
    let best = Infinity;
    for (let i = 0; i <= 300; i++) {
      const s = 0.2 + (2.8 * i) / 300;
      best = Math.min(best, 1 / (8 * s * s) + (s * s) / 2);
    }
    expect(best - 0.5).toBeGreaterThan(0);
    expectStored("variational-energy-never-below-exact", best - 0.5);
  });

  it("wkb-energy-for-n-equals-2", () => {
    // Solve integral_{-a}^{a} sqrt(2E - x^2) dx = (2 + 1/2) pi for E by bisection
    let lo = 0.1;
    let hi = 10;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      const a = Math.sqrt(2 * mid);
      const action = integrate((x) => Math.sqrt(Math.max(0, 2 * mid - x * x)), -a, a);
      if (action < (2 + 0.5) * Math.PI) lo = mid;
      else hi = mid;
    }
    expect(lo).toBeCloseTo(2.5, 4);
    expectStored("wkb-energy-for-n-equals-2", lo);
  });
});
