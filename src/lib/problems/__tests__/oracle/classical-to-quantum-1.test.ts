import { describe, expect, it } from "vitest";
import { getProblem, getProblemsForLesson } from "../../registry";

/** The six lessons of chunk classical-to-quantum-1. */
const LESSONS = [
  "classical-states-and-observables",
  "expectation-values-and-uncertainty",
  "from-classical-to-quantum-probability",
  "from-postulates-to-quantum-computing",
  "position-and-momentum",
  "stationary-states",
].map((slug) => `quantum-mechanics/classical-to-quantum/${slug}`);

/** A complex number as [re, im]. */
type C = [number, number];
type M = C[][];

const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const conj = (a: C): C => [a[0], -a[1]];
const abs2 = (a: C): number => a[0] * a[0] + a[1] * a[1];
const polar = (r: number, theta: number): C => [r * Math.cos(theta), r * Math.sin(theta)];

const X: M = [
  [[0, 0], [1, 0]],
  [[1, 0], [0, 0]],
];
const Y: M = [
  [[0, 0], [0, -1]],
  [[0, 1], [0, 0]],
];
const Z: M = [
  [[1, 0], [0, 0]],
  [[0, 0], [-1, 0]],
];
const PLUS: C[] = [
  [Math.SQRT1_2, 0],
  [Math.SQRT1_2, 0],
];

const apply = (m: M, v: C[]): C[] => m.map((row) => row.reduce<C>((s, e, j) => add(s, mul(e, v[j])), [0, 0]));
/** <v|m|v> */
const expectation = (m: M, v: C[]): C => apply(m, v).reduce<C>((s, e, i) => add(s, mul(conj(v[i]), e)), [0, 0]);

function expectStored(slug: string, recomputed: number) {
  const answer = getProblem(slug)?.answer;
  if (!answer || answer.type !== "numeric") throw new Error(`numeric problem missing: ${slug}`);
  expect(Math.abs(answer.value - recomputed)).toBeLessThanOrEqual(answer.tolerance ?? 0);
}

describe("oracle: classical-to-quantum-1 numeric problems", () => {
  it("covers every numeric problem in the chunk", () => {
    const numeric = LESSONS.flatMap((lesson) => getProblemsForLesson(lesson))
      .filter((p) => p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(numeric).toEqual([
      "classical-oscillator-energy",
      "classical-sum-comparison",
      "commutator-antisymmetry",
      "minimum-momentum-uncertainty",
      "quantum-interference-calculation",
      "stationary-probability-check",
      "three-qubit-dimension-synthesis",
      "uncertainty-bound-yz",
      "uncertainty-of-y-in-plus-state",
    ]);
  });

  it("classical-oscillator-energy", () => {
    // E = p^2/(2m) + x^2 with m = 3, x = 2, p = 6
    expectStored("classical-oscillator-energy", 6 ** 2 / (2 * 3) + 2 ** 2);
  });

  it("classical-sum-comparison", () => {
    // |psi1|^2 + |psi2|^2
    expectStored("classical-sum-comparison", abs2([0.3, 0]) + abs2(polar(0.3, (2 * Math.PI) / 3)));
  });

  it("quantum-interference-calculation", () => {
    // |psi1 + psi2|^2
    expectStored("quantum-interference-calculation", abs2(add([0.3, 0], polar(0.3, (2 * Math.PI) / 3))));
  });

  it("commutator-antisymmetry", () => {
    // [B,A] = c [A,B] on explicit matrices (A = X, B = Y), read off one nonzero entry
    const product = (a: M, b: M, i: number, j: number): C => add(mul(a[i][0], b[0][j]), mul(a[i][1], b[1][j]));
    const bracket = (a: M, b: M): C => {
      const ba = product(b, a, 0, 0);
      return add(product(a, b, 0, 0), [-ba[0], -ba[1]]);
    };
    expectStored("commutator-antisymmetry", bracket(Y, X)[1] / bracket(X, Y)[1]);
  });

  it("minimum-momentum-uncertainty", () => {
    // Gaussian packet of position spread s: momentum variance = hbar^2 * integral |psi'|^2 dx, in hbar = 1
    const s = 0.7;
    const h = 0.001;
    let variance = 0;
    for (let x = -10; x <= 10; x += h) {
      const psi = Math.exp(-(x * x) / (4 * s * s)) / Math.sqrt(s * Math.sqrt(2 * Math.PI));
      const slope = (-x / (2 * s * s)) * psi;
      variance += slope * slope * h;
    }
    // answer is in units of hbar/dx, so multiply dp by dx = s
    expectStored("minimum-momentum-uncertainty", Math.sqrt(variance) * s);
  });

  it("stationary-probability-check", () => {
    // |<1|psi(t)>|^2, integrating i dpsi/dtau = (Z/2) psi (tau = w t) from |1>
    // with fourth-order Taylor steps, so no phase factor is assumed
    for (const wt of [0, 0.3, 1, Math.PI, 5, 40]) {
      const steps = 4000;
      let state: C[] = [[0, 0], [1, 0]];
      for (let n = 0; n < steps; n++) {
        let term = state;
        for (let k = 1; k <= 4; k++) {
          term = apply(Z, term).map((a) => mul([0, -wt / (2 * steps * k)], a));
          state = state.map((a, i) => add(a, term[i]));
        }
      }
      expectStored("stationary-probability-check", abs2(state[1]));
    }
  });

  it("three-qubit-dimension-synthesis", () => {
    // count the basis labels |b1 b2 b3>
    const labels = [0, 1].flatMap((a) => [0, 1].flatMap((b) => [0, 1].map((c) => `${a}${b}${c}`)));
    expectStored("three-qubit-dimension-synthesis", new Set(labels).size);
  });

  it("uncertainty-bound-yz", () => {
    // (1/2)|<YZ - ZY>| in |+>
    const forward = apply(Y, apply(Z, PLUS));
    const backward = apply(Z, apply(Y, PLUS));
    const bracket = PLUS.reduce<C>(
      (s, v, i) => add(s, mul(conj(v), add(forward[i], [-backward[i][0], -backward[i][1]]))),
      [0, 0],
    );
    expectStored("uncertainty-bound-yz", 0.5 * Math.sqrt(abs2(bracket)));
  });

  it("uncertainty-of-y-in-plus-state", () => {
    // sqrt(<Y^2> - <Y>^2), with <Y^2> = ||Y|+>||^2
    const meanSquare = apply(Y, PLUS).reduce((s, a) => s + abs2(a), 0);
    const mean = expectation(Y, PLUS)[0];
    expectStored("uncertainty-of-y-in-plus-state", Math.sqrt(meanSquare - mean * mean));
  });
});
