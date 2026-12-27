import { describe, expect, it } from "vitest";
import { getAllProblems, getProblem } from "../../registry";

const PREFIX = "quantum-hardware/noise-decoherence-and-scaling/";

function numericAnswer(slug: string) {
  const problem = getProblem(slug);
  if (!problem || problem.answer.type !== "numeric") throw new Error(`numeric problem missing: ${slug}`);
  return problem.answer;
}

function expectWithin(slug: string, recomputed: number) {
  const answer = numericAnswer(slug);
  expect(Math.abs(recomputed - answer.value), slug).toBeLessThanOrEqual(answer.tolerance);
}

/** Largest N with factor^N still at or above one half, found by repeated multiplication. */
function lastGateAtOrAboveHalf(factor: number): number {
  let survival = 1;
  let n = 0;
  while (survival * factor >= 0.5) {
    survival *= factor;
    n++;
  }
  return n;
}

describe("oracle: noise-decoherence-and-scaling numeric problems", () => {
  it("covers every numeric problem in the chunk", () => {
    const numeric = getAllProblems()
      .filter((p) => (p.meta.lesson ?? "").startsWith(PREFIX) && p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(numeric).toEqual([
      "crosstalk-fidelity-at-0.1",
      "gamma-for-100us-t1",
      "gates-until-50-percent-at-99.99",
      "max-t2-for-given-t1",
      "physical-qubits-for-10-logical",
      "success-probability-500-gates",
    ]);
  });

  it("crosstalk-fidelity-at-0.1", () => {
    // Spectator starts in |0>, R_x(eps) = [[c, -is], [-is, c]] with half-angle c, s, so F = |<0|R_x|0>|^2.
    // The target qubit is ideal in both states and contributes a factor of exactly 1.
    const eps = 0.1;
    const spectator = [
      { re: Math.cos(eps / 2), im: 0 },
      { re: 0, im: -Math.sin(eps / 2) },
    ];
    expect(spectator.reduce((sum, a) => sum + a.re * a.re + a.im * a.im, 0)).toBeCloseTo(1, 12);
    const perGate = spectator[0].re ** 2 + spectator[0].im ** 2;
    expectWithin("crosstalk-fidelity-at-0.1", lastGateAtOrAboveHalf(perGate));
  });

  it("crosstalk-fidelity-at-0.1: the other two leak models its explanation quotes", () => {
    const eps = 0.1;
    // Same sign every gate: rotate the real Bloch angle and read off |<0|psi>|^2.
    let theta = 0;
    let n = 0;
    while (Math.cos((theta + eps) / 2) ** 2 >= 0.5) {
      theta += eps;
      n++;
    }
    expect(n).toBe(15);

    // Random sign: average R_x(+eps) and R_x(-eps) on the Bloch vector. y cancels, z shrinks by cos(eps).
    let z = 1;
    let y = 0;
    for (let gate = 1; gate <= 2000; gate++) {
      const branches = [eps, -eps].map((a) => ({
        y: Math.cos(a) * y - Math.sin(a) * z,
        z: Math.sin(a) * y + Math.cos(a) * z,
      }));
      y = (branches[0].y + branches[1].y) / 2;
      z = (branches[0].z + branches[1].z) / 2;
      expect((1 + z) / 2).toBeGreaterThanOrEqual(0.5);
      expect((1 + z) / 2).toBeCloseTo((1 + Math.cos(eps) ** gate) / 2, 10);
    }
  });

  it("gamma-for-100us-t1", () => {
    // gamma = 1 - P(dt), with P from integrating dP/dt = -P/T1 by RK4.
    const t1 = 100;
    const dt = 1;
    const steps = 1000;
    const h = dt / steps;
    const rate = (p: number) => -p / t1;
    let p = 1;
    for (let i = 0; i < steps; i++) {
      const k1 = rate(p);
      const k2 = rate(p + (h / 2) * k1);
      const k3 = rate(p + (h / 2) * k2);
      const k4 = rate(p + h * k3);
      p += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    }
    expectWithin("gamma-for-100us-t1", 1 - p);
  });

  it("gates-until-50-percent-at-99.99", () => {
    // First depth at which the running product of 0.9999 is at or below one half.
    expectWithin("gates-until-50-percent-at-99.99", lastGateAtOrAboveHalf(0.9999) + 1);
  });

  it("max-t2-for-given-t1", () => {
    // Zero-temperature relaxation plus dephasing is completely positive only if the
    // Choi block [[1, c], [c, 1 - g]] is PSD: c^2 <= 1 - g, with c = e^(-t/T2), 1 - g = e^(-t/T1).
    const t1 = 80;
    const physical = (t2: number) => [1, 10, 80, 500].every((t) => Math.exp(-t / t1) - Math.exp((-2 * t) / t2) >= 0);
    let lo = 1;
    let hi = 1000;
    for (let i = 0; i < 100; i++) {
      const mid = (lo + hi) / 2;
      if (physical(mid)) lo = mid;
      else hi = mid;
    }
    expectWithin("max-t2-for-given-t1", lo);
  });

  it("physical-qubits-for-10-logical", () => {
    // Ten logical qubits, each a block of 1000 physical qubits.
    const blocks = Array.from({ length: 10 }, () => 1000);
    expectWithin("physical-qubits-for-10-logical", blocks.reduce((a, b) => a + b, 0));
  });

  it("success-probability-500-gates", () => {
    // Product of 500 independent gate successes.
    let success = 1;
    for (let i = 0; i < 500; i++) success *= 1 - 0.001;
    expectWithin("success-probability-500-gates", success);
  });
});
