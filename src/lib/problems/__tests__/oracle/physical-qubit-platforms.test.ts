/**
 * Oracle for the numeric problems of Physical Qubit Platforms. Every answer is
 * recomputed here with plain arithmetic or a small explicit integration,
 * without the src/lib/quantum helpers the problem files use, and compared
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

/**
 * First time |1> is fully populated for i dc/dt = omega * sigma_x c, c(0) = |0>,
 * found by RK4 on the four real components. This is the lesson's convention
 * P1 = sin^2(omega t), not the omega/2 convention.
 */
function firstFullTransfer(omega: number): number {
  const dt = 1e-4 / omega;
  // state = [Re c0, Im c0, Re c1, Im c1]
  const derivative = (s: number[]) => [omega * s[3], -omega * s[2], omega * s[1], -omega * s[0]];
  const step = (s: number[], k: number[], h: number) => s.map((v, j) => v + h * k[j]);
  let state = [1, 0, 0, 0];
  let previous = 0;
  for (let n = 1; n < 1e6; n++) {
    const k1 = derivative(state);
    const k2 = derivative(step(state, k1, dt / 2));
    const k3 = derivative(step(state, k2, dt / 2));
    const k4 = derivative(step(state, k3, dt));
    state = state.map((v, j) => v + (dt / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    const p1 = state[2] ** 2 + state[3] ** 2;
    if (p1 < previous) return (n - 1) * dt;
    previous = p1;
  }
  throw new Error("no population maximum found");
}

describe("oracle: physical-qubit-platforms numeric problems", () => {
  it("covers every numeric problem in the course", () => {
    const slugs = getAllProblems()
      .filter((p) => p.meta.course === "physical-qubit-platforms" && p.answer.type === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(slugs).toEqual(["hypothetical-device-gate-budget", "ion-gate-budget-computation", "pi-pulse-duration-25mhz"]);
  });

  it("hypothetical-device-gate-budget", () => {
    // N = T_coh / t_gate, both in nanoseconds
    expectAnswer("hypothetical-device-gate-budget", 500_000 / 50);
  });

  it("ion-gate-budget-computation", () => {
    // N = T_coh / t_gate, both in microseconds
    expectAnswer("ion-gate-budget-computation", 2_000_000 / 200);
  });

  it("pi-pulse-duration-25mhz", () => {
    // t_pi = first maximum of P1 under H = omega sigma_x (expected pi / (2 omega)), in ns
    const omega = 2 * Math.PI * 25e6;
    expectAnswer("pi-pulse-duration-25mhz", firstFullTransfer(omega) * 1e9);
  });
});
