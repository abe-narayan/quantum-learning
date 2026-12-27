/**
 * Oracle for the numeric problems of Simulating Quantum Systems. Every answer
 * is recomputed here with plain arithmetic and a hand-written 2x2 calculation,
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

/** Real 2x2 matrix product. H, Z and every density matrix here are real. */
function mul(a: number[][], b: number[][]): number[][] {
  return a.map((row) => b[0].map((_, j) => row.reduce((sum, v, k) => sum + v * b[k][j], 0)));
}

describe("simulating-quantum-systems numeric answers", () => {
  it("covers every numeric problem in the course", () => {
    const slugs = getAllProblems()
      .filter((p) => p.meta.course === "simulating-quantum-systems" && p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(slugs).toEqual(["flops-for-1000-gates-30-qubits", "hh-with-dephasing-p0", "memory-for-25-qubits"]);
  });

  it("flops-for-1000-gates-30-qubits", () => {
    // gates x 2^n amplitude updates, with 2^n built by repeated doubling
    let amplitudes = 1;
    for (let qubit = 0; qubit < 30; qubit++) amplitudes *= 2;
    expectAnswer("flops-for-1000-gates-30-qubits", 1000 * amplitudes);
  });

  it("memory-for-25-qubits", () => {
    // 2^25 amplitudes x (8 bytes real + 8 bytes imaginary)
    let amplitudes = 1;
    for (let qubit = 0; qubit < 25; qubit++) amplitudes *= 2;
    expectAnswer("memory-for-25-qubits", amplitudes * (8 + 8));
  });

  it("hh-with-dephasing-p0", () => {
    // rho -> H rho H, then both off-diagonals times (1 - lambda), done twice
    const s = 1 / Math.sqrt(2);
    const H = [
      [s, s],
      [s, -s],
    ];
    let rho = [
      [1, 0],
      [0, 0],
    ];
    for (let gate = 0; gate < 2; gate++) {
      rho = mul(mul(H, rho), H);
      rho[0][1] *= 1 - 0.2;
      rho[1][0] *= 1 - 0.2;
    }
    expect(rho[0][0]).toBeCloseTo((1 + (1 - 0.2)) / 2, 12);
    expectAnswer("hh-with-dephasing-p0", rho[0][0]);
  });
});
