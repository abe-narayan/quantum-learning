/**
 * Oracle for the numeric problems of Compilation & Hybrid Algorithms. Every
 * answer is recomputed here with plain arithmetic, without the
 * src/lib/quantum helpers the problem files use, and compared within the
 * problem's own tolerance.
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

/** SWAPs used on a linear chain: walk the control next to the target, then walk it back. */
function swapsThereAndBack(control: number, target: number): number {
  let position = control;
  let oneWay = 0;
  while (Math.abs(target - position) > 1) {
    position += Math.sign(target - position);
    oneWay++;
  }
  return 2 * oneWay;
}

/** CNOTs needed to exchange the two bits of every basis state: a^=b, b^=a, a^=b. */
function cnotsPerSwap(): number {
  for (const [a0, b0] of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
    let a = a0;
    let b = b0;
    b ^= a;
    a ^= b;
    b ^= a;
    expect([a, b]).toEqual([b0, a0]);
  }
  return 3;
}

/** <Z> after `times` depolarizing steps rho -> (1-p) rho + p I/2, starting from |0><0|. */
function depolarizedZ(p: number, times: number): number {
  let up = 1;
  let down = 0;
  for (let i = 0; i < times; i++) {
    up = (1 - p) * up + p / 2;
    down = (1 - p) * down + p / 2;
  }
  return up - down;
}

describe("compilation-and-hybrid-algorithms numeric answers", () => {
  it("covers every numeric problem in the course", () => {
    const slugs = getAllProblems()
      .filter((p) => p.meta.course === "compilation-and-hybrid-algorithms" && p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(slugs).toEqual([
      "circuit-vqe-matches-exact",
      "confusion-matrix-correction-95-90",
      "swap-overhead-1-4",
      "total-cnot-equivalent-ops",
      "total-swaps-500-iterations",
      "zero-noise-extrapolation-at-p-0-1",
    ]);
  });

  it("circuit-vqe-matches-exact", () => {
    // Ry(t)|0> = (cos t/2, sin t/2), so <Z> = cos^2(t/2) - sin^2(t/2); minimise over a grid.
    let lowest = Infinity;
    for (let i = 0; i <= 2000; i++) {
      const half = (Math.PI * i) / 2000;
      lowest = Math.min(lowest, Math.cos(half) ** 2 - Math.sin(half) ** 2);
    }
    expectAnswer("circuit-vqe-matches-exact", lowest);
  });

  it("confusion-matrix-correction-95-90", () => {
    // P(read 1) = 0.05 (1 - t) + 0.90 t = 0.70, solved for t = P(true 1).
    expectAnswer("confusion-matrix-correction-95-90", (0.7 - 0.05) / (0.9 - 0.05));
  });

  it("swap-overhead-1-4", () => {
    // Count the hops one by one on the chain, then the return journey.
    expectAnswer("swap-overhead-1-4", swapsThereAndBack(1, 4));
  });

  it("total-cnot-equivalent-ops", () => {
    // SWAPs for CNOT(0,5), three CNOTs each, plus the requested CNOT.
    expectAnswer("total-cnot-equivalent-ops", swapsThereAndBack(0, 5) * cnotsPerSwap() + 1);
  });

  it("total-swaps-500-iterations", () => {
    // Most layers of ONE circuit with 0.995^(4 SWAPs * 3 CNOTs * layers) >= 1/2,
    // found by multiplying it out. (Errors do not carry between executions, so
    // the question is about depth; the slug is older than that wording.)
    let survival = 1;
    let layers = 0;
    for (;;) {
      let next = survival;
      for (let g = 0; g < 4 * cnotsPerSwap(); g++) next *= 0.995;
      if (next < 0.5) break;
      survival = next;
      layers++;
    }
    expectAnswer("total-swaps-500-iterations", layers);
  });

  it("zero-noise-extrapolation-at-p-0-1", () => {
    // Line through (1, <Z>(1)) and (3, <Z>(3)) from the density matrix, read at 0.
    const y1 = depolarizedZ(0.1, 1);
    const y3 = depolarizedZ(0.1, 3);
    expectAnswer("zero-noise-extrapolation-at-p-0-1", y1 - (1 * (y3 - y1)) / (3 - 1));
  });
});
