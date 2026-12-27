import { describe, expect, it } from "vitest";
import { getProblem } from "../../registry";

// Independent recomputation of every numeric problem in chunk
// quantum-gates-and-circuits-3. Plain arithmetic on real and imaginary parts;
// nothing from src/lib/quantum is imported. Qubit 0 is the leftmost bit.

type C = [number, number];
const h = Math.SQRT1_2;
const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const prob = (a: C) => a[0] ** 2 + a[1] ** 2;

/** Matrix times vector, both written out in full. */
const apply = (m: number[][], v: C[]): C[] =>
  m.map((row) => row.reduce<C>((sum, x, j) => add(sum, mul([x, 0], v[j])), [0, 0]));

// Two-qubit matrices in the basis 00, 01, 10, 11.
const H_ON_Q0 = [
  [h, 0, h, 0],
  [0, h, 0, h],
  [h, 0, -h, 0],
  [0, h, 0, -h],
];
const X_ON_Q0 = [
  [0, 0, 1, 0],
  [0, 0, 0, 1],
  [1, 0, 0, 0],
  [0, 1, 0, 0],
];
const CNOT_01 = [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 0, 1],
  [0, 0, 1, 0],
];

function expectStored(slug: string, expected: number) {
  const problem = getProblem(slug);
  if (!problem || problem.answer.type !== "numeric") throw new Error(`${slug}: not a numeric problem`);
  expect(Math.abs(problem.answer.value - expected)).toBeLessThanOrEqual(problem.answer.tolerance ?? 0);
}

describe("oracle: quantum-gates-and-circuits-3 numeric answers", () => {
  it("forced-clone-state-probability", () => {
    // CNOT(0,1) is one concrete U with U|00> = |00> and U|10> = |11>, so it
    // must give the forced output on (|00> + i|10>)/sqrt2.
    const basis = (i: number): C[] => [0, 1, 2, 3].map((j): C => [i === j ? 1 : 0, 0]);
    expect(apply(CNOT_01, basis(0))).toEqual(basis(0));
    expect(apply(CNOT_01, basis(2))).toEqual(basis(3));
    const input: C[] = [[h, 0], [0, 0], [0, h], [0, 0]];
    expectStored("forced-clone-state-probability", prob(apply(CNOT_01, input)[3]));
  });

  it("minus-i-plus-tensor-probability", () => {
    // Full Kronecker product of |-i> and |+>, normalised, then read slot 11.
    const minusI: C[] = [[h, 0], [0, -h]];
    const plus: C[] = [[h, 0], [h, 0]];
    const joint = minusI.flatMap((a) => plus.map((b) => mul(a, b)));
    expect(joint.reduce((sum, a) => sum + prob(a), 0)).toBeCloseTo(1, 10);
    expectStored("minus-i-plus-tensor-probability", prob(joint[3]));
  });

  it("superdense-01-message-decode-probability", () => {
    // P(01) of H_0 CNOT X_0 CNOT H_0 |00>.
    let state: C[] = [[1, 0], [0, 0], [0, 0], [0, 0]];
    for (const gate of [H_ON_Q0, CNOT_01, X_ON_Q0, CNOT_01, H_ON_Q0]) state = apply(gate, state);
    expectStored("superdense-01-message-decode-probability", prob(state[1]));
  });

  it("toffoli-t-count-on-target-qubit", () => {
    // Count T and T-dagger (d) on line 2 of the 15-gate circuit, after checking
    // that the circuit is exactly Toffoli, phases included.
    const circuit = ["h2", "c12", "d2", "c02", "t2", "c12", "d2", "c02", "t1", "t2", "c01", "h2", "t0", "d1", "c01"];
    const bit = (q: number) => 4 >> q;

    for (let input = 0; input < 8; input++) {
      let state: C[] = Array.from({ length: 8 }, (_, i): C => [i === input ? 1 : 0, 0]);
      for (const gate of circuit) {
        const kind = gate[0];
        const q = Number(gate[1]);
        const next: C[] = Array.from({ length: 8 }, (): C => [0, 0]);
        state.forEach((amp, i) => {
          const set = (i & bit(q)) !== 0;
          if (kind === "c") {
            const j = set ? i ^ bit(Number(gate[2])) : i;
            next[j] = add(next[j], amp);
          } else if (kind === "h") {
            next[i & ~bit(q)] = add(next[i & ~bit(q)], mul([h, 0], amp));
            next[i | bit(q)] = add(next[i | bit(q)], mul([set ? -h : h, 0], amp));
          } else {
            const phase: C = set ? [h, kind === "t" ? h : -h] : [1, 0];
            next[i] = add(next[i], mul(phase, amp));
          }
        });
        state = next;
      }
      const target = input >= 6 ? input ^ 1 : input;
      state.forEach((amp, i) => {
        expect(amp[0]).toBeCloseTo(i === target ? 1 : 0, 10);
        expect(amp[1]).toBeCloseTo(0, 10);
      });
    }

    const onTarget = circuit.filter((g) => (g[0] === "t" || g[0] === "d") && g[1] === "2").length;
    expectStored("toffoli-t-count-on-target-qubit", onTarget);
  });
});
