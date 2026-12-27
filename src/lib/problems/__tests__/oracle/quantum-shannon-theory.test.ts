import { describe, expect, it } from "vitest";
import { getProblem } from "../../registry";

// Independent oracle for the numeric problems of chunk quantum-shannon-theory.
// Every state here is real, so a small real-symmetric eigensolver is enough and
// no project helper is trusted.

type M = number[][];

const mm = (a: M, b: M): M => a.map((row) => b[0].map((_, j) => row.reduce((s, v, k) => s + v * b[k][j], 0)));
const tr = (a: M): M => a[0].map((_, j) => a.map((row) => row[j]));
const plus = (a: M, b: M): M => a.map((row, i) => row.map((v, j) => v + b[i][j]));
const times = (c: number, a: M): M => a.map((row) => row.map((v) => c * v));
const kron = (a: M, b: M): M => a.flatMap((ra) => b.map((rb) => ra.flatMap((x) => rb.map((y) => x * y))));
const trace = (a: M): number => a.reduce((s, row, i) => s + row[i], 0);
const ket = (...v: number[]): M => {
  const n = Math.hypot(...v);
  return v.map((x) => [x / n]);
};
const proj = (k: M): M => mm(k, tr(k));
const conj = (k: M, rho: M): M => mm(k, mm(rho, tr(k)));

/** Eigenvalues of a real symmetric matrix by cyclic Jacobi rotations. */
function eigenvalues(input: M): number[] {
  const a = input.map((row) => [...row]);
  const n = a.length;
  for (let sweep = 0; sweep < 60; sweep++) {
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) < 1e-15) continue;
        const t = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]);
        const c = Math.cos(t);
        const s = Math.sin(t);
        for (let k = 0; k < n; k++) {
          const [x, y] = [a[k][p], a[k][q]];
          a[k][p] = c * x - s * y;
          a[k][q] = s * x + c * y;
        }
        for (let k = 0; k < n; k++) {
          const [x, y] = [a[p][k], a[q][k]];
          a[p][k] = c * x - s * y;
          a[q][k] = s * x + c * y;
        }
      }
    }
  }
  return a.map((row, i) => row[i]);
}

/** von Neumann entropy in bits. */
const S = (rho: M): number => eigenvalues(rho).reduce((s, l) => (l > 1e-12 ? s - l * Math.log2(l) : s), 0);

/** Marginals of a two-qubit state in the basis |ab>, index 2a + b. */
const traceB = (r: M): M => [0, 1].map((a) => [0, 1].map((c) => r[2 * a][2 * c] + r[2 * a + 1][2 * c + 1]));
const traceA = (r: M): M => [0, 1].map((b) => [0, 1].map((d) => r[b][d] + r[2 + b][2 + d]));
const mutualInformation = (r: M): number => S(traceB(r)) + S(traceA(r)) - S(r);

const I2: M = [[1, 0], [0, 1]];
const Z: M = [[1, 0], [0, -1]];
const bell = proj(ket(1, 0, 0, 1));
/** Amplitude-damping dilation in the basis |system, environment>. */
const dampingUnitary = (g: number): M => [
  [1, 0, 0, 0],
  [0, Math.sqrt(1 - g), Math.sqrt(g), 0],
  [0, -Math.sqrt(g), Math.sqrt(1 - g), 0],
  [0, 0, 0, 1],
];
const depolarize =(rho: M, p: number): M => plus(times(1 - p, rho), times(p / rho.length, I2));
const choose = (n: number, k: number): number => (k === 0 ? 1 : (choose(n, k - 1) * (n - k + 1)) / k);

function expectAnswer(slug: string, computed: number) {
  const answer = getProblem(slug)?.answer;
  if (answer?.type !== "numeric") throw new Error(`${slug} is not a numeric problem`);
  expect(Math.abs(computed - answer.value)).toBeLessThanOrEqual(answer.tolerance);
}

describe("oracle: quantum-shannon-theory numeric problems", () => {
  it("capacity-entanglement-breaking-threshold", () => {
    // smallest eigenvalue of the partial transpose of (1-p) Phi+ + p I/4 crosses zero
    const minEigenvalue = (p: number) => {
      const rho = bell.map((row, i) => row.map((v, j) => (1 - p) * v + (i === j ? p / 4 : 0)));
      const pt = rho.map((row, i) => row.map((_, j) => rho[(i & 2) | (j & 1)][(j & 2) | (i & 1)]));
      return Math.min(...eigenvalues(pt));
    };
    let [lo, hi] = [0, 1];
    for (let i = 0; i < 50; i++) {
      const mid = (lo + hi) / 2;
      if (minEigenvalue(mid) < 0) lo = mid;
      else hi = mid;
    }
    expectAnswer("capacity-entanglement-breaking-threshold", lo);
  });

  it("data-processing-mutual-information-at-lambda", () => {
    // Kraus sqrt(1 - l/2) I, sqrt(l/2) Z on qubit B of a Bell pair, then I = S(A) + S(B) - S(AB)
    const l = 0.6;
    const rho = plus(
      times(1 - l / 2, conj(kron(I2, I2), bell)),
      times(l / 2, conj(kron(I2, Z), bell)),
    );
    expectAnswer("data-processing-mutual-information-at-lambda", mutualInformation(rho));
  });

  it("distillation-rate-from-entanglement-entropy", () => {
    // m ~ n S(rho_A) for sqrt(0.7)|00> + sqrt(0.3)|11>
    const rho = proj(ket(Math.sqrt(0.7), 0, 0, Math.sqrt(0.3)));
    expectAnswer("distillation-rate-from-entanglement-entropy", 500 * S(traceB(rho)));
  });

  it("holevo-chi-bb84-at-p", () => {
    // chi = S(average output) - average output entropy
    const out0 = depolarize(proj(ket(1, 0)), 0.2);
    const outPlus = depolarize(proj(ket(1, 1)), 0.2);
    const chi = S(times(0.5, plus(out0, outPlus))) - 0.5 * S(out0) - 0.5 * S(outPlus);
    expectAnswer("holevo-chi-bb84-at-p", chi);
  });

  it("mutual-information-classical-correlation", () => {
    // I = S(A) + S(B) - S(AB) for 0.8|00><00| + 0.2|11><11|
    const rho = plus(times(0.8, proj(ket(1, 0, 0, 0))), times(0.2, proj(ket(0, 0, 0, 1))));
    expectAnswer("mutual-information-classical-correlation", mutualInformation(rho));
  });

  it("normalizing-a-four-outcome-qubit-povm", () => {
    // c * sum of the four projectors = I, so c = d / trace(sum)
    const sum = [ket(1, 0), ket(0, 1), ket(1, 1), ket(1, -1)].map(proj).reduce(plus);
    const c = 2 / trace(sum);
    times(c, sum).forEach((row, i) => row.forEach((v, j) => expect(v).toBeCloseTo(I2[i][j], 12)));
    expectAnswer("normalizing-a-four-outcome-qubit-povm", c);
  });

  it("stinespring-environment-outcome-probability", () => {
    // Evolve rho (system) x |0><0| (environment) with the joint unitary and
    // read the environment's |1> population, without going through K1.
    const joint = conj(dampingUnitary(0.4), kron(proj(ket(1, 1)), proj(ket(1, 0))));
    expectAnswer("stinespring-environment-outcome-probability", traceA(joint)[1][1]);
  });

  it("stinespring-kraus-nonuniqueness-entry", () => {
    // Read the Kraus operator for the environment vector (|0> + |1>)/sqrt 2 off
    // U: <s'| K |s> = sum_e <e_new|e> <s' e| U |s 0>
    const U = dampingUnitary(0.4);
    const eNew = [Math.SQRT1_2, Math.SQRT1_2];
    const K = [0, 1].map((out) => [0, 1].map((inp) => eNew[0] * U[2 * out][2 * inp] + eNew[1] * U[2 * out + 1][2 * inp]));
    expectAnswer("stinespring-kraus-nonuniqueness-entry", K[0][1]);
  });

  it("typical-subspace-probability-mass", () => {
    // Born weights of all 2^4 strings of the 4-copy state, grouped by the number
    // of |0> branches, over |k - np| <= sigma with endpoints included
    const [n, p] = [4, 0.9];
    const sigma = Math.sqrt(n * p * (1 - p));
    let mass = 0;
    let total = 0;
    for (let x = 0; x < 2 ** n; x++) {
      let weight = 1;
      let k = 0;
      for (let bit = 0; bit < n; bit++) {
        const one = (x >> bit) & 1;
        weight *= one ? 1 - p : p;
        k += 1 - one;
      }
      total += weight;
      if (Math.abs(k - n * p) <= sigma + 1e-9) mass += weight;
    }
    expect(total).toBeCloseTo(1, 12);
    expectAnswer("typical-subspace-probability-mass", mass);
  });

  it("unambiguous-discrimination-success-probability", () => {
    // Do not assume the optimal weight: find the largest a for which
    // E? = I - a(|psi2 perp><psi2 perp| + |psi1 perp><psi1 perp|) is still positive
    const psi1 = ket(1, 0);
    const P1 = proj(ket(0.6, -0.8)); // annihilates psi2 = (0.8, 0.6)
    const P2 = proj(ket(0, 1)); // annihilates psi1
    expect(trace(mm(P1, proj(ket(0.8, 0.6))))).toBeCloseTo(0, 12);
    let [lo, hi] = [0, 1];
    for (let i = 0; i < 50; i++) {
      const a = (lo + hi) / 2;
      if (Math.min(...eigenvalues(plus(I2, times(-a, plus(P1, P2))))) >= 0) lo = a;
      else hi = a;
    }
    expectAnswer("unambiguous-discrimination-success-probability", lo * trace(mm(P1, proj(psi1))));
  });
});

describe("oracle: numbers typed into the quantum-shannon-theory lessons", () => {
  it("a projective measurement that gives up on psi2 is inconclusive 68% of the time", () => {
    // measure in {psi2, psi2 perp}; only the perp outcome names psi1
    const perp = proj(ket(0.8, -0.6));
    const named = 0.5 * trace(mm(perp, proj(ket(1, 0)))) + 0.5 * trace(mm(perp, proj(ket(0.6, 0.8))));
    expect(1 - named).toBeCloseTo(0.68, 12);
  });

  it("type measurement on six copies yields 1.37 ebits, short of nH by the entropy of k", () => {
    const [n, p] = [6, 0.9];
    const P = Array.from({ length: n + 1 }, (_, k) => choose(n, k) * p ** k * (1 - p) ** (n - k));
    const yieldEbits = P.reduce((sum, w, k) => sum + w * Math.log2(choose(n, k)), 0);
    const outcomeEntropy = P.reduce((sum, w) => sum - w * Math.log2(w), 0);
    const nH = -n * (p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
    expect(yieldEbits).toBeCloseTo(1.37, 2);
    expect(nH - yieldEbits).toBeCloseTo(outcomeEntropy, 12);
  });

  it("an eavesdropper's Holevo bound on the BB84 bit is 0.399, not 0.601", () => {
    const half = (a: M, b: M) => times(0.5, plus(a, b));
    const bit0 = half(proj(ket(1, 0)), proj(ket(1, 1)));
    const bit1 = half(proj(ket(0, 1)), proj(ket(1, -1)));
    expect(S(half(bit0, bit1)) - 0.5 * S(bit0) - 0.5 * S(bit1)).toBeCloseTo(0.399, 3);
  });
});
