// Independent oracle for the problems of chunk quantum-gates-and-circuits-2.
// Nothing from src/lib/quantum is imported: the problems build their answers with
// that engine, so reusing it here would prove nothing.
import { describe, expect, it } from "vitest";
import { getProblem } from "@/lib/problems/registry";
import type { MultipleChoiceProblem, NumericProblem } from "@/lib/problems/types";

// Complex amplitude [re, im]. Qubit 0 is the leftmost (most significant) bit.
type C = [number, number];
type State = C[];
type Gate = number[][];

const R = Math.SQRT1_2;
const H: Gate = [[R, R], [R, -R]];
const X: Gate = [[0, 1], [1, 0]];
const Z: Gate = [[1, 0], [0, -1]];

const basis = (n: number): State => Array.from({ length: 2 ** n }, (_, i): C => [i === 0 ? 1 : 0, 0]);
const bit = (index: number, qubit: number, n: number) => (index >> (n - 1 - qubit)) & 1;
const prob = ([re, im]: C) => re * re + im * im;

/** new_i = sum over b of G[bit_q(i)][b] * old_(i with bit q set to b). */
function gate(state: State, G: Gate, q: number, n: number): State {
  const mask = 1 << (n - 1 - q);
  return state.map((_, i): C => {
    const low = state[i & ~mask];
    const high = state[i | mask];
    const [g0, g1] = G[bit(i, q, n)];
    return [g0 * low[0] + g1 * high[0], g0 * low[1] + g1 * high[1]];
  });
}

/** CNOT permutes basis states: flip the target bit where the control bit is 1. */
function cnot(state: State, control: number, target: number, n: number): State {
  return state.map((_, i) => state[bit(i, control, n) ? i ^ (1 << (n - 1 - target)) : i]);
}

/** Born rule marginal: sum |c_i|^2 over the indices whose qubit q reads `value`. */
function marginal(state: State, q: number, value: number, n: number): number {
  return state.reduce((sum, amp, i) => (bit(i, q, n) === value ? sum + prob(amp) : sum), 0);
}

function expectStoredAnswer(slug: string, expected: number) {
  const problem = getProblem(slug) as NumericProblem | undefined;
  expect(problem, slug).toBeDefined();
  expect(problem!.answer.type).toBe("numeric");
  expect(Math.abs(problem!.answer.value - expected)).toBeLessThanOrEqual(problem!.answer.tolerance);
}

describe("oracle: quantum-gates-and-circuits-2 numeric problems", () => {
  it("bell-state-outcome-probability", () => {
    // P(11) = |<11| CNOT(0,1) (H x I) |00>|^2
    const state = cnot(gate(basis(2), H, 0, 2), 0, 1, 2);
    expectStoredAnswer("bell-state-outcome-probability", prob(state[3]));
  });

  it("four-qubit-parameter-gap", () => {
    // (2 * 2^n - normalization - global phase) - 2n
    const n = 4;
    expectStoredAnswer("four-qubit-parameter-gap", 2 * 2 ** n - 2 - 2 * n);
  });

  it("h-on-q1-then-cnot-1-0-outcome", () => {
    // P(11) = |<11| CNOT(1,0) (I x H) |00>|^2
    const state = cnot(gate(basis(2), H, 1, 2), 1, 0, 2);
    expectStoredAnswer("h-on-q1-then-cnot-1-0-outcome", prob(state[3]));
  });

  it("phase-on-qubit-zero-concentration", () => {
    // P(10) = |<10| (H x H) (Z x I) (H x H) |00>|^2
    let state = gate(gate(basis(2), H, 0, 2), H, 1, 2);
    state = gate(state, Z, 0, 2);
    state = gate(gate(state, H, 0, 2), H, 1, 2);
    expectStoredAnswer("phase-on-qubit-zero-concentration", prob(state[2]));
  });

  it("qubit1-measurement-probability-asymmetric-state", () => {
    // P(q1=0) for (1/2)|00> + (sqrt3/2)|01>
    const state: State = [[0.5, 0], [Math.sqrt(3) / 2, 0], [0, 0], [0, 0]];
    expectStoredAnswer("qubit1-measurement-probability-asymmetric-state", marginal(state, 1, 0, 2));
  });

  it("teleportation-final-population-matches-message", () => {
    // |psi>|00> -> H(1), CNOT(1,2), CNOT(0,1), H(0); keep the q0=1, q1=1 branch; X then Z on q2.
    let state = basis(3);
    state[0] = [0.6, 0];
    state[4] = [0, 0.8];
    state = cnot(gate(state, H, 1, 3), 1, 2, 3);
    state = gate(cnot(state, 0, 1, 3), H, 0, 3);
    const branch = state.map((amp, i): C => (bit(i, 0, 3) && bit(i, 1, 3) ? amp : [0, 0]));
    const weight = branch.reduce((sum, amp) => sum + prob(amp), 0);
    expect(weight).toBeCloseTo(0.25, 12);
    let collapsed = branch.map(([re, im]): C => [re / Math.sqrt(weight), im / Math.sqrt(weight)]);
    collapsed = gate(gate(collapsed, X, 2, 3), Z, 2, 3);
    // Bob's amplitudes must equal the message exactly, not only in probability.
    expect(collapsed[6][0]).toBeCloseTo(0.6, 12);
    expect(collapsed[7][1]).toBeCloseTo(0.8, 12);
    expectStoredAnswer("teleportation-final-population-matches-message", marginal(collapsed, 2, 1, 3));
  });
});

const mul = (a: Gate, b: Gate): Gate => a.map((row) => b[0].map((_, j) => row.reduce((s, v, k) => s + v * b[k][j], 0)));
const add = (a: Gate, b: Gate): Gate => a.map((row, i) => row.map((v, j) => v + b[i][j]));
const kron = (a: Gate, b: Gate): Gate =>
  a.flatMap((ra) => b.map((rb) => ra.flatMap((x) => rb.map((y) => x * y))));
const same = (a: Gate, b: Gate) =>
  a.length === b.length && a.every((row, i) => row.every((v, j) => Math.abs(v - b[i][j]) < 1e-12));

function choice(slug: string): MultipleChoiceProblem {
  const problem = getProblem(slug) as MultipleChoiceProblem | undefined;
  expect(problem, slug).toBeDefined();
  return problem!;
}

describe("oracle: quantum-gates-and-circuits-2 choices with one right answer", () => {
  it("correct-operator-order-h-then-x", () => {
    const { question, answer } = choice("correct-operator-order-h-then-x");
    const operators: Record<string, Gate> = {
      "$X \\cdot H$": mul(X, H),
      "$H \\cdot X$": mul(H, X),
      "$H + X$": add(H, X),
      "$H \\otimes X$": kron(H, X),
    };
    // H acts first, so the circuit's operator is X H. Exactly the marked option equals it.
    const matching = question.options.filter((option) => same(operators[option.text], mul(X, H)));
    expect(matching.map((option) => option.id)).toEqual([answer.correctOptionId]);
  });

  it("which-variant-still-gives-00", () => {
    const hh = (s: State) => gate(gate(s, H, 0, 2), H, 1, 2);
    const plusPlus = hh(basis(2));
    const zOn1 = gate(plusPlus, Z, 1, 2);
    // d: measure qubit 1 after Z, then H on both, averaged over the two outcomes.
    const measured = [0, 1].reduce((total, outcome) => {
      const kept = zOn1.map((amp, i): C => (bit(i, 1, 2) === outcome ? amp : [0, 0]));
      const weight = kept.reduce((sum, amp) => sum + prob(amp), 0);
      const collapsed = kept.map(([re, im]): C => [re / Math.sqrt(weight), im / Math.sqrt(weight)]);
      return total + weight * prob(hh(collapsed)[0]);
    }, 0);
    const p00: Record<string, number> = {
      a: prob(hh(gate(plusPlus, Z, 0, 2))[0]),
      b: prob(hh(gate(gate(plusPlus, Z, 0, 2), Z, 1, 2))[0]),
      c: prob(hh(plusPlus)[0]),
      d: measured,
    };
    expect(p00.d).toBeCloseTo(0.5, 12);
    const { question, answer } = choice("which-variant-still-gives-00");
    const certain = question.options.filter((option) => p00[option.id] > 1 - 1e-12);
    expect(certain.map((option) => option.id)).toEqual([answer.correctOptionId]);
  });
});
