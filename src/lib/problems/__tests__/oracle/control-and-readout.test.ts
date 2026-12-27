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

/**
 * Population of |1> after time t from |0> under H/hbar = omega * sigma_x, built
 * from the eigenvalues +-omega: c1 = (exp(-i omega t) - exp(+i omega t)) / 2.
 */
function drivenPopulation(omega: number, t: number): number {
  const re = (Math.cos(-omega * t) - Math.cos(omega * t)) / 2;
  const im = (Math.sin(-omega * t) - Math.sin(omega * t)) / 2;
  return re * re + im * im;
}

describe("oracle: control-and-readout numeric problems", () => {
  it("covers every numeric problem in the chunk", () => {
    const numeric = getAllProblems()
      .filter((p) => p.meta.course === "control-and-readout" && p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(numeric).toEqual([
      "expected-readout-errors-99-percent",
      "miscalibration-percentage-error",
      "occupation-at-50mk",
      "pulse-duration-for-pi-over-2",
      "recover-omega-from-scan",
    ]);
  });

  it("expected-readout-errors-99-percent", () => {
    // errors = shots - shots read correctly = 1000 - 990
    expectStored("expected-readout-errors-99-percent", 1000 - (1000 * 99) / 100);
  });

  it("miscalibration-percentage-error", () => {
    // first peak at omega t = pi/2, so omega / 2 pi = 1 / (4 t)
    const tPeak = 20e-9;
    const hertz = 1 / (4 * tPeak);
    expect(drivenPopulation(2 * Math.PI * hertz, tPeak)).toBeCloseTo(1, 12);
    expectStored("miscalibration-percentage-error", hertz / 1e6);
  });

  it("occupation-at-50mk", () => {
    // nbar = sum n exp(-n x) / sum exp(-n x), x = h f / k_B T (ladder partition sum, exact SI constants)
    const x = (6.62607015e-34 * 5e9) / (1.380649e-23 * 0.05);
    let weight = 0;
    let mean = 0;
    for (let n = 0; n < 200; n++) {
      const p = Math.exp(-n * x);
      weight += p;
      mean += n * p;
    }
    expectStored("occupation-at-50mk", mean / weight);
  });

  it("pulse-duration-for-pi-over-2", () => {
    // bisect for the first t where the population reaches sin^2(theta / 2), theta = pi/2
    const omega = 2 * Math.PI * 20e6;
    let lo = 0;
    let hi = Math.PI / (2 * omega);
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (drivenPopulation(omega, mid) < 0.5) lo = mid;
      else hi = mid;
    }
    expectStored("pulse-duration-for-pi-over-2", lo * 1e9);
  });

  it("recover-omega-from-scan", () => {
    // omega / 2 pi = 1 / (4 t_pi) with the prompt's t_pi = 13.89 ns
    const tPi = 13.89e-9;
    expect(drivenPopulation(2 * Math.PI * 18e6, tPi)).toBeCloseTo(1, 6);
    expectStored("recover-omega-from-scan", 1 / (4 * tPi) / 1e6);
  });
});
