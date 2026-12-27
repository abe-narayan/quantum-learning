// Independent recomputation of every numeric problem in the physics chunk
// fault-tolerance-frontiers-2. Nothing here imports a helper from the problems.
import { describe, expect, it } from "vitest";
import { getProblem } from "../../registry";

function stored(slug: string) {
  const problem = getProblem(slug);
  if (!problem || problem.answer.type !== "numeric") throw new Error(`no numeric problem ${slug}`);
  return { value: problem.answer.value, tolerance: problem.answer.tolerance ?? 0 };
}

function expectWithinTolerance(slug: string, computed: number) {
  const { value, tolerance } = stored(slug);
  expect(Math.abs(computed - value)).toBeLessThanOrEqual(tolerance);
}

/** Z-error weight counts that pass the [[15,1,3]] X checks: XOR of the qubit labels 1..15 in the support is 0. */
function undetectedWeights(): number[] {
  const counts = new Array<number>(16).fill(0);
  for (let pattern = 0; pattern < 1 << 15; pattern++) {
    let syndrome = 0;
    let weight = 0;
    for (let q = 0; q < 15; q++) {
      if (pattern & (1 << q)) {
        syndrome ^= q + 1;
        weight += 1;
      }
    }
    if (syndrome === 0) counts[weight] += 1;
  }
  return counts;
}

describe("oracle: fault-tolerance-frontiers-2", () => {
  it("magic-state-distillation-rounds-needed", () => {
    // Odd-weight undetected patterns are logical errors (the all-ones pattern is logical Z).
    const counts = undetectedWeights();
    expect(counts[1]).toBe(0);
    expect(counts[2]).toBe(0);
    expect(counts[3]).toBe(35);
    // eps_out = sum_odd A_w p^w (1-p)^(15-w) / sum_all A_w p^w (1-p)^(15-w)
    const exact = (p: number) => {
      let bad = 0;
      let accepted = 0;
      counts.forEach((a, w) => {
        const term = a * p ** w * (1 - p) ** (15 - w);
        accepted += term;
        if (w % 2 === 1) bad += term;
      });
      return bad / accepted;
    };
    const rounds = (step: (p: number) => number) => {
      let p = 0.01;
      let n = 0;
      while (p >= 1e-10 && n < 10) {
        p = step(p);
        n += 1;
      }
      return n;
    };
    expectWithinTolerance("magic-state-distillation-rounds-needed", rounds((p) => counts[3] * p ** 3));
    expect(rounds(exact)).toBe(rounds((p) => counts[3] * p ** 3));
    // the lesson's exact break-even (0.141) and output error at p = 0.1 (4.8e-2)
    expect(exact(0.141)).toBeLessThan(0.141);
    expect(exact(0.142)).toBeGreaterThan(0.142);
    expect(exact(0.1)).toBeCloseTo(0.048, 3);
  });

  it("resource-estimation-code-distance-for-tighter-budget", () => {
    // smallest odd d with 0.1^((d+1)/2) <= 0.01 / (10 + 40)
    let d = 1;
    while (0.1 ** ((d + 1) / 2) > 0.01 / 50) d += 2;
    expectWithinTolerance("resource-estimation-code-distance-for-tighter-budget", d);
  });

  it("resource-estimation-factory-share-with-nine-logical-qubits", () => {
    // 15 factory patches / (15 + 9) patches, each d^2 data + (d^2 - 1) ancilla qubits
    for (const d of [3, 9, 25]) {
      const patch = d * d + (d * d - 1);
      expectWithinTolerance(
        "resource-estimation-factory-share-with-nine-logical-qubits",
        (15 * patch) / (15 * patch + 9 * patch),
      );
    }
  });

  it("threshold-concatenation-two-levels", () => {
    // p_{k+1} = c p_k^2 with c = 200, p_0 = 0.002, applied twice
    let p = 0.002;
    for (let level = 0; level < 2; level++) p = 200 * p * p;
    expectWithinTolerance("threshold-concatenation-two-levels", p);
  });
});
