import { describe, expect, it } from "vitest";
import { getProblem } from "../../registry";

// Independent recomputation of every numeric problem in chunk
// error-correction-and-fault-tolerance. Plain arithmetic on real amplitudes
// and 2x2 matrices; nothing from src/lib/quantum is imported. Qubit 0 is the
// leftmost bit.

const bit = (index: number, qubit: number, n = 3) => (index >> (n - 1 - qubit)) & 1;

/** alpha|000> + beta|111> with alpha = 0.6, beta = 0.8. */
const encoded = [0.6, 0, 0, 0, 0, 0, 0, 0.8];

const applyX = (v: number[], qubit: number) => v.map((_, i) => v[i ^ (1 << (2 - qubit))]);
const applyZ = (v: number[], qubit: number) => v.map((a, i) => (bit(i, qubit) ? -a : a));

/** Syndrome bit of Z_a Z_b is (1 - <v|Z_a Z_b|v>) / 2. */
const parityBit = (v: number[], a: number, b: number) =>
  Math.round((1 - v.reduce((sum, x, i) => sum + x * x * (bit(i, a) ^ bit(i, b) ? -1 : 1), 0)) / 2);
const syndrome = (v: number[]) => [parityBit(v, 0, 1), parityBit(v, 1, 2)];

function expectStored(slug: string, expected: number) {
  const problem = getProblem(slug);
  if (!problem || problem.answer.type !== "numeric") throw new Error(`${slug}: not a numeric problem`);
  expect(Math.abs(problem.answer.value - expected)).toBeLessThanOrEqual(problem.answer.tolerance ?? 0);
}

describe("oracle: error-correction-and-fault-tolerance numeric answers", () => {
  it("bit-flip-code-blind-to-z", () => {
    // s1 + s2 with s = (1 - <Z Z>)/2 on Z_1 (alpha|000> + beta|111>).
    const [s1, s2] = syndrome(applyZ(encoded, 1));
    expectStored("bit-flip-code-blind-to-z", s1 + s2);
  });

  it("shor-code-qubit-count", () => {
    // Three blocks (|000> + |111>) tensored together: n = log2 of the vector length.
    const block = [1, 0, 0, 0, 0, 0, 0, 1];
    const kron = (a: number[], b: number[]) => a.flatMap((x) => b.map((y) => x * y));
    expectStored("shor-code-qubit-count", Math.log2(kron(kron(block, block), block).length));
  });

  it("weight-2-error-logical-flip", () => {
    // <000| R X0 X1 |psi>, where R is the lowest-weight X correction with the same syndrome.
    const corrupted = applyX(applyX(encoded, 0), 1);
    const seen = syndrome(corrupted).join();
    const corrections = [encoded, ...[0, 1, 2].map((q) => applyX(encoded, q))].map((v) => syndrome(v).join());
    const choice = corrections.indexOf(seen);
    expect(choice).toBeGreaterThan(0);
    expectStored("weight-2-error-logical-flip", applyX(corrupted, choice - 1)[0]);
  });

  it("y-equals-ixz-verification", () => {
    // Im[i (XZ)_01] = (XZ)_01, since X and Z are real.
    const X = [
      [0, 1],
      [1, 0],
    ];
    const Z = [
      [1, 0],
      [0, -1],
    ];
    const xz01 = X[0][0] * Z[0][1] + X[0][1] * Z[1][1];
    expectStored("y-equals-ixz-verification", xz01);
  });
});
