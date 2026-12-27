import { describe, expect, it } from "vitest";
import { getAllProblems, getProblem } from "../../registry";

const LESSONS = [
  "apex/research-methods-and-synthesis/reproducing-and-designing-experiments",
  "apex/research-methods-and-synthesis/capstone-the-quantum-computing-landscape-today",
];

function numericAnswer(slug: string) {
  const problem = getProblem(slug);
  if (!problem || problem.answer.type !== "numeric") throw new Error(`numeric problem missing: ${slug}`);
  return problem.answer;
}

/**
 * Stabilizer count of a distance-d rotated surface code, found by walking the
 * (d+1) x (d+1) plaquette positions of a d x d data-qubit grid. Bulk faces are
 * all kept; boundary faces alternate, one type per pair of edges; corners drop.
 */
function rotatedCodeStabilizers(d: number): number {
  let count = 0;
  for (let r = 0; r <= d; r++) {
    for (let c = 0; c <= d; c++) {
      const xType = (r + c) % 2 === 0;
      const topOrBottom = r === 0 || r === d;
      const leftOrRight = c === 0 || c === d;
      if (topOrBottom && leftOrRight) continue;
      if (topOrBottom && !xType) continue;
      if (leftOrRight && xType) continue;
      count++;
    }
  }
  return count;
}

describe("oracle: research-methods-and-synthesis-2 numeric problems", () => {
  it("covers every numeric problem in the chunk", () => {
    const numeric = getAllProblems()
      .filter((p) => LESSONS.includes(p.meta.lesson ?? "") && p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(numeric).toEqual([
      "capstone-landscape-logical-qubits-from-a-physical-count",
      "shot-noise-standard-error-p75-n300",
    ]);
  });

  it("capstone-landscape-logical-qubits-from-a-physical-count", () => {
    const answer = numericAnswer("capstone-landscape-logical-qubits-from-a-physical-count");

    // patches = how many whole (d^2 data + one ancilla per stabilizer) blocks fit in the budget.
    const d = 9;
    const perPatch = d * d + rotatedCodeStabilizers(d);
    let patches = 0;
    while ((patches + 1) * perPatch <= 1121) patches++;

    expect(perPatch).toBe(2 * d * d - 1);
    expect(Math.abs(patches - answer.value)).toBeLessThanOrEqual(answer.tolerance);
  });

  it("shot-noise-standard-error-p75-n300", () => {
    const answer = numericAnswer("shot-noise-standard-error-p75-n300");

    // SE^2 = sum_k Binomial(N, p)(k) (k/N - p)^2, summed term by term.
    const N = 300;
    const p = 0.75;
    let pmf = (1 - p) ** N;
    let variance = 0;
    let total = 0;
    for (let k = 0; k <= N; k++) {
      variance += pmf * (k / N - p) ** 2;
      total += pmf;
      pmf *= ((N - k) / (k + 1)) * (p / (1 - p));
    }

    expect(total).toBeCloseTo(1, 10);
    expect(Math.abs(Math.sqrt(variance) - answer.value)).toBeLessThanOrEqual(answer.tolerance);
  });
});
