import { describe, expect, it } from "vitest";
import { getProblem } from "../../registry";

/** The ten numeric problems of chunk operators-observables-measurement. */
const CHUNK = [
  "bell-state-z0-measurement-probability",
  "characteristic-timescale-calculation",
  "degenerate-measurement-probability",
  "distinct-joint-eigenvalue-pairs",
  "minimum-timescale-from-energy-spread",
  "post-measurement-state-component",
  "sequential-measurement-probability",
  "synthesis-repeated-measurement-certainty",
  "trace-of-projector-equals-degeneracy",
  "xz-commutator-entry",
];

// Every matrix and state in these problems is real, so plain numbers suffice.
type V = number[];
type M = number[][];

const apply = (m: M, v: V): V => m.map((row) => row.reduce((s, e, j) => s + e * v[j], 0));
const matmul = (a: M, b: M): M => a.map((row) => b[0].map((_, k) => row.reduce((s, e, j) => s + e * b[j][k], 0)));
const kron = (a: M, b: M): M =>
  a.flatMap((ra) => b.map((rb) => ra.flatMap((x) => rb.map((y) => x * y))));
const diag = (d: V): M => d.map((x, i) => d.map((_, j) => (i === j ? x : 0)));
const norm2 = (v: V): number => v.reduce((s, x) => s + x * x, 0);
/** Projector onto the eigenvalue-a eigenspace of a diagonal matrix. */
const projector = (op: M, a: number): M => diag(op.map((row, i) => (Math.abs(row[i] - a) < 1e-12 ? 1 : 0)));

const I2: M = [[1, 0], [0, 1]];
const X: M = [[0, 1], [1, 0]];
const Z: M = [[1, 0], [0, -1]];
const s = Math.SQRT1_2;
const N = diag([1, 1, 2]);
const psi3: V = [1, 1, 1].map((x) => x / Math.sqrt(3));

/**
 * <n.sigma> at time t under H = w Z (hbar = 1), starting from
 * (|0> + e^{i phase} |1>)/sqrt 2.
 */
const qubitMean = (n: V, w: number, phase: number, t: number): number => {
  const c0 = [s * Math.cos(-w * t), s * Math.sin(-w * t)];
  const c1 = [s * Math.cos(phase + w * t), s * Math.sin(phase + w * t)];
  // conj(c0) * c1
  const re = c0[0] * c1[0] + c0[1] * c1[1];
  const im = c0[0] * c1[1] - c0[1] * c1[0];
  return n[2] * (norm2(c0) - norm2(c1)) + 2 * (n[0] * re + n[1] * im);
};
const derivative = (f: (t: number) => number, t: number, h = 1e-6): number => (f(t + h) - f(t - h)) / (2 * h);

const recomputed: Record<string, () => number> = {
  // P(Z0=+1) = || P+ |Phi+> ||^2 with Z0 = Z (x) I
  "bell-state-z0-measurement-probability": () => norm2(apply(projector(kron(Z, I2), 1), [s, 0, 0, s])),
  // A state realising the data: H = 0.75 Z and A = 2X in |+i> have Delta A = 2
  // and |d<A>/dt| = 3. Delta t_A is then how long <A> takes, at that rate, to
  // move by one spread; the rate comes from differencing the evolved state.
  "characteristic-timescale-calculation": () => {
    const meanA = (t: number) => 2 * qubitMean([1, 0, 0], 0.75, Math.PI / 2, t);
    const spread = Math.sqrt(4 - meanA(0) ** 2);
    expect(spread).toBeCloseTo(2, 12);
    expect(Math.abs(derivative(meanA, 0))).toBeCloseTo(3, 6);
    return spread / Math.abs(derivative(meanA, 0));
  },
  // P(N=1) = || P1 psi ||^2
  "degenerate-measurement-probability": () => norm2(apply(projector(N, 1), psi3)),
  // number of distinct pairs (N_ii, M_ii)
  "distinct-joint-eigenvalue-pairs": () => {
    const m = diag([5, -5, 7]);
    return new Set(N.map((row, i) => `${row[i]},${m[i][i]}`)).size;
  },
  // H = 2Z in |+> has Delta E = 2 (hbar = 1). Search the observables n.sigma and
  // a range of times for the smallest Delta A / |d<A>/dt|, without using the bound.
  "minimum-timescale-from-energy-spread": () => {
    let smallest = Infinity;
    for (let i = 0; i <= 12; i++) {
      for (let j = 0; j < 24; j++) {
        const theta = (i * Math.PI) / 12;
        const phi = (j * Math.PI) / 12;
        const n: V = [Math.sin(theta) * Math.cos(phi), Math.sin(theta) * Math.sin(phi), Math.cos(theta)];
        for (const t of [0, 0.1, 0.37]) {
          const meanA = (u: number) => qubitMean(n, 2, 0, u);
          const rate = Math.abs(derivative(meanA, t));
          if (rate < 1e-6) continue;
          smallest = Math.min(smallest, Math.sqrt(Math.max(0, 1 - meanA(t) ** 2)) / rate);
        }
      }
    }
    return smallest;
  },
  // <0| P1 psi> / || P1 psi ||
  "post-measurement-state-component": () => {
    const projected = apply(projector(N, 1), psi3);
    return projected[0] / Math.sqrt(norm2(projected));
  },
  // sum over X outcomes of |<0|x>|^2 |<x|0>|^2 = P(Z=0 last)
  "sequential-measurement-probability": () => {
    const xStates: V[] = [[s, s], [s, -s]];
    return xStates.reduce((sum, x) => {
      const pX = (x[0] * 1 + x[1] * 0) ** 2;
      return sum + pX * x[0] ** 2;
    }, 0);
  },
  // || P1 psi' ||^2 with psi' = P1 psi / || P1 psi ||
  "synthesis-repeated-measurement-certainty": () => {
    const projected = apply(projector(N, 1), psi3);
    const after = projected.map((x) => x / Math.sqrt(norm2(projected)));
    return norm2(apply(projector(N, 1), after));
  },
  // Tr(P) for eigenvalue 3 of diag(3,3,5)
  "trace-of-projector-equals-degeneracy": () =>
    projector(diag([3, 3, 5]), 3).reduce((sum, row, i) => sum + row[i], 0),
  // |(XZ - ZX)_01|
  "xz-commutator-entry": () => Math.abs(matmul(X, Z)[0][1] - matmul(Z, X)[0][1]),
};

describe("oracle: operators, observables and measurement", () => {
  it("covers every numeric problem in the chunk", () => {
    expect(Object.keys(recomputed).sort()).toEqual([...CHUNK].sort());
  });

  it.each(CHUNK)("%s matches the stored answer", (slug) => {
    const problem = getProblem(slug);
    expect(problem).toBeDefined();
    const answer = problem!.answer;
    expect(answer.type).toBe("numeric");
    if (answer.type !== "numeric") return;
    expect(Math.abs(recomputed[slug]() - answer.value)).toBeLessThanOrEqual(answer.tolerance);
  });
});
