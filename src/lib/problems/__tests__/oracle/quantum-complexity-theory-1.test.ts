import { describe, expect, it } from "vitest";
import { getProblem } from "../../registry";
import type { MultipleChoiceProblem, NumericProblem } from "../../types";

/** Independent recomputation of answers in chunk quantum-complexity-theory-1. */

function numeric(slug: string): NumericProblem {
  const problem = getProblem(slug);
  expect(problem, slug).toBeDefined();
  expect(problem!.answer.type).toBe("numeric");
  return problem as NumericProblem;
}

/**
 * Exact count, out of 3^k equally likely outcomes, of runs in which more than
 * half of k copies are wrong (each copy: 1 wrong outcome, 2 right ones).
 */
function majorityWrongCount(k: number): bigint {
  let ways: bigint[] = [BigInt(1)];
  for (let copy = 0; copy < k; copy++) {
    const next: bigint[] = new Array(ways.length + 1).fill(BigInt(0));
    ways.forEach((w, wrong) => {
      next[wrong] += w * BigInt(2);
      next[wrong + 1] += w;
    });
    ways = next;
  }
  return ways.reduce((sum, w, wrong) => (2 * wrong > k ? sum + w : sum), BigInt(0));
}

describe("oracle: quantum complexity theory, chunk 1", () => {
  it("per-term precision is the error budget (b-a)/3 shared over m terms", () => {
    const problem = numeric("local-hamiltonian-verification-precision-union-bound");
    // Read the instance from the prompt, so an edited prompt cannot drift from the answer.
    const terms = Number(/m ?= ?(\d+)/.exec(problem.question.prompt)?.[1]);
    const gap = Number(/b-a ?= ?(\d+\.\d+)/.exec(problem.question.prompt)?.[1]);
    // eps = ((b - a) / 3) / m
    const epsilon = gap / 3 / terms;
    expect(Math.abs(problem.answer.value - epsilon)).toBeLessThanOrEqual(problem.answer.tolerance!);
    // The answer typed to 6 decimal places, as the input hint asks, is accepted.
    expect(Math.abs(Number(epsilon.toFixed(6)) - problem.answer.value)).toBeLessThanOrEqual(
      problem.answer.tolerance!
    );
  });

  it("smallest odd k whose exact majority-vote failure is at most 5%", () => {
    const problem = numeric("qma-amplification-threshold-5-percent");
    // failure(k) = #(wrong > k/2) / 3^k <= 1/20, compared in integers
    let k = 1;
    while (BigInt(20) * majorityWrongCount(k) > BigInt(3) ** BigInt(k)) k += 2;
    expect(Math.abs(problem.answer.value - k)).toBeLessThanOrEqual(problem.answer.tolerance ?? 0);
  });

  it("only the marked option has zero energy under the propagation term for U = X", () => {
    const problem = getProblem("local-hamiltonian-propagation-term-null-space-mc");
    expect(problem?.answer.type).toBe("multiple-choice");
    const answer = (problem as MultipleChoiceProblem).answer;
    // For U = X the term is A†A / 2 with A = |1><1| ⊗ I - |1><0| ⊗ X, so the
    // energy of v is |Av|^2 / 2. A sends (v00, v01, v10, v11) to (v10 - v01, v11 - v00).
    const energy = ([v00, v01, v10, v11]: number[]) => ((v10 - v01) ** 2 + (v11 - v00) ** 2) / 2;
    const s = Math.SQRT1_2;
    const options: Record<string, number[]> = {
      a: [s, 0, 0, s],
      b: [s, 0, s, 0],
      c: [0, s, 0, s],
      d: [s, 0, 0, -s],
    };
    const annihilated = Object.keys(options).filter((id) => energy(options[id]) < 1e-12);
    expect(annihilated).toEqual([answer.correctOptionId]);
  });
});
