/**
 * Oracle for the numeric problems of Quantum Information Theory. Every answer
 * is recomputed here from explicit small matrices, without the src/lib/quantum
 * helpers, and compared within the problem's own tolerance.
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

type M = number[][];
const zeros = (n: number): M => Array.from({ length: n }, () => new Array<number>(n).fill(0));
const mul = (a: M, b: M): M => a.map((row) => b[0].map((_, j) => row.reduce((s, x, k) => s + x * b[k][j], 0)));
const add = (a: M, b: M): M => a.map((row, i) => row.map((x, j) => x + b[i][j]));
const dag = (a: M): M => a[0].map((_, j) => a.map((row) => row[j]));
const kron = (a: M, b: M): M =>
  Array.from({ length: a.length * b.length }, (_, i) =>
    Array.from({ length: a.length * b.length }, (_, j) =>
      a[Math.floor(i / b.length)][Math.floor(j / b.length)] * b[i % b.length][j % b.length],
    ),
  );
const channel = (rho: M, kraus: M[]): M =>
  kraus.reduce((sum, k) => add(sum, mul(mul(k, rho), dag(k))), zeros(rho.length));
const outer = (v: number[]): M => v.map((x) => v.map((y) => x * y));
const expectation = (v: number[], rho: M) =>
  v.reduce((s, x, i) => s + x * v.reduce((t, y, j) => t + rho[i][j] * y, 0), 0);

/** Jacobi rotations for a real symmetric matrix: eigenvalues and eigenvectors (columns). */
function eigen(matrix: M): { values: number[]; vectors: M } {
  const a = matrix.map((row) => [...row]);
  const n = a.length;
  const v = zeros(n);
  for (let i = 0; i < n; i++) v[i][i] = 1;
  for (let sweep = 0; sweep < 100; sweep++) {
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) < 1e-15) continue;
        const theta = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]);
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        for (let k = 0; k < n; k++) {
          const [kp, kq] = [a[k][p], a[k][q]];
          a[k][p] = c * kp - s * kq;
          a[k][q] = s * kp + c * kq;
          const [vp, vq] = [v[k][p], v[k][q]];
          v[k][p] = c * vp - s * vq;
          v[k][q] = s * vp + c * vq;
        }
        for (let k = 0; k < n; k++) {
          const [pk, qk] = [a[p][k], a[q][k]];
          a[p][k] = c * pk - s * qk;
          a[q][k] = s * pk + c * qk;
        }
      }
    }
  }
  return { values: a.map((row, i) => row[i]), vectors: v };
}

const R = Math.SQRT1_2;
/** Phi+, Phi-, Psi+, Psi- in the basis 00, 01, 10, 11. */
const BELL = [
  [R, 0, 0, R],
  [R, 0, 0, -R],
  [0, R, R, 0],
  [0, R, -R, 0],
];
const I2: M = [[1, 0], [0, 1]];
const X: M = [[0, 1], [1, 0]];
const Z: M = [[1, 0], [0, -1]];
const ZX = mul(Z, X);
/** (I x W_m)|Phi+> is BELL[m] up to sign, for W = I, Z, X, ZX. */
const PAULIS = [I2, Z, X, ZX];

const amplitudeDamping = (g: number): M[] => [[[1, 0], [0, Math.sqrt(1 - g)]], [[0, Math.sqrt(g)], [0, 0]]];
/** Probability lambda/2 of a Z flip, so coherences shrink by 1 - lambda. */
const dephasing = (l: number): M[] => [
  [[Math.sqrt(1 - l / 2), 0], [0, Math.sqrt(1 - l / 2)]],
  [[Math.sqrt(l / 2), 0], [0, -Math.sqrt(l / 2)]],
];

const h = (ps: number[]) => -ps.reduce((s, p) => s + (p > 1e-15 ? p * Math.log2(p) : 0), 0);

/**
 * Squared fidelity of teleporting the qubit (a, b e^{i phi}) through a real
 * resource: sum over Alice's outcomes m of |<psi| W_m <Bell_m|psi> x resource>|^2,
 * with the resource expanded in its eigenvectors.
 */
function teleportFidelity(a: number, b: number, phi: number, resource: M): number {
  const psi = [
    [a, 0],
    [b * Math.cos(phi), b * Math.sin(phi)],
  ];
  const { values, vectors } = eigen(resource);
  let total = 0;
  values.forEach((weight, k) => {
    BELL.forEach((bell, m) => {
      const bob = [0, 1].map((qb) => {
        const amp = [0, 0];
        for (let q0 = 0; q0 < 2; q0++) {
          for (let q1 = 0; q1 < 2; q1++) {
            const c = bell[2 * q0 + q1] * vectors[2 * q1 + qb][k];
            amp[0] += c * psi[q0][0];
            amp[1] += c * psi[q0][1];
          }
        }
        return amp;
      });
      const fix = dag(PAULIS[m]);
      let re = 0;
      let im = 0;
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
          re += fix[i][j] * (psi[i][0] * bob[j][0] + psi[i][1] * bob[j][1]);
          im += fix[i][j] * (psi[i][0] * bob[j][1] - psi[i][1] * bob[j][0]);
        }
      }
      total += weight * (re * re + im * im);
    });
  });
  return total;
}

/** Mean probability of decoding the right two bits from a dephased Phi+. */
function superdenseSuccess(lambda: number): number {
  const resource = channel(outer(BELL[0]), dephasing(lambda).map((k) => kron(I2, k)));
  return (
    PAULIS.reduce((sum, w, m) => {
      const encode = kron(w, I2);
      return sum + expectation(BELL[m], mul(mul(encode, resource), dag(encode)));
    }, 0) / 4
  );
}

describe("quantum-information-theory numeric answers", () => {
  it("covers every numeric problem in the course", () => {
    const slugs = getAllProblems()
      .filter((p) => p.meta.course === "quantum-information-theory" && p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(slugs).toEqual([
      "average-teleportation-fidelity",
      "choi-block-eigenvalue-at-gamma",
      "combined-t2-from-two-processes",
      "relative-entropy-near-pure",
      "schmidt-coefficients-to-entropy",
      "steane-codespace-dimension",
      "superdense-lambda-for-target-success",
      "trace-distance-at-half-damping",
      "werner-concurrence-at-half",
    ]);
  });

  // Simulated teleportation, averaged over the six Pauli eigenstates (a 2-design).
  it("average teleportation fidelity", () => {
    const resource = BELL.map((v, i) => outer(v).map((row) => row.map((x) => x * (i === 0 ? 0.85 : 0.05)))).reduce(add);
    const states: [number, number, number][] = [
      [1, 0, 0],
      [0, 1, 0],
      [R, R, 0],
      [R, R, Math.PI],
      [R, R, Math.PI / 2],
      [R, R, -Math.PI / 2],
    ];
    const mean = states.reduce((s, [a, b, phi]) => s + teleportFidelity(a, b, phi, resource), 0) / states.length;
    expectAnswer("average-teleportation-fidelity", mean);
  });

  // Largest eigenvalue of J = sum_ij |i><j| x E(|i><j|) at gamma = 0.6.
  it("Choi block eigenvalue", () => {
    let choi = zeros(4);
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const unit = zeros(2);
        unit[i][j] = 1;
        choi = add(choi, kron(unit, channel(unit, amplitudeDamping(0.6))));
      }
    }
    expectAnswer("choi-block-eigenvalue-at-gamma", Math.max(...eigen(choi).values));
  });

  // T2 = -rho01 / (d rho01/dt) from the two dissipators L rho L^T - {L^T L, rho}/2.
  it("combined T2", () => {
    const jumps: M[] = [
      [[0, Math.sqrt(1 / 5)], [0, 0]],
      [[Math.sqrt(1 / (2 * 8)), 0], [0, -Math.sqrt(1 / (2 * 8))]],
    ];
    const rho: M = [[0.5, 0.5], [0.5, 0.5]];
    const rate = jumps.reduce((sum, l) => {
      const ltl = mul(dag(l), l);
      const jump = mul(mul(l, rho), dag(l));
      return sum + jump[0][1] - 0.5 * (mul(ltl, rho)[0][1] + mul(rho, ltl)[0][1]);
    }, 0);
    expectAnswer("combined-t2-from-two-processes", -rho[0][1] / rate);
  });

  // S(rho || I/2) = 1 - S(rho) bits.
  it("relative entropy", () => {
    expectAnswer("relative-entropy-near-pure", 1 - h([0.99, 0.01]));
  });

  // Entropy of the eigenvalues of rho_A = M M^T for a locally rotated Schmidt state.
  it("Schmidt entropy", () => {
    const rot = (t: number): M => [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]];
    const amplitudes = mul(mul(rot(0.4), [[Math.sqrt(0.8), 0], [0, Math.sqrt(0.2)]]), dag(rot(1.1)));
    expectAnswer("schmidt-coefficients-to-entropy", h(eigen(mul(amplitudes, dag(amplitudes))).values));
  });

  // Codespace dimension = trace of prod_g (I + g)/2 over the 128 basis states.
  it("Steane codespace dimension", () => {
    const masks = [0b0001111, 0b0110011, 0b1010101];
    const parity = (x: number) => x.toString(2).split("1").length - 1;
    let trace = 0;
    for (let basis = 0; basis < 128; basis++) {
      let state = new Array<number>(128).fill(0);
      state[basis] = 1;
      for (const mask of masks) state = state.map((amp, i) => (amp + state[i ^ mask]) / 2);
      for (const mask of masks) state = state.map((amp, i) => (parity(i & mask) % 2 ? 0 : amp));
      trace += state[basis];
    }
    expectAnswer("steane-codespace-dimension", trace);
  });

  // Bisection on the simulated success probability for P = 0.75.
  it("superdense dephasing strength", () => {
    let low = 0;
    let high = 1;
    for (let i = 0; i < 50; i++) {
      const mid = (low + high) / 2;
      if (superdenseSuccess(mid) > 0.75) low = mid;
      else high = mid;
    }
    expectAnswer("superdense-lambda-for-target-success", low);
  });

  // D = (1/2) sum |eigenvalues of rho - E(rho)| for rho = |+><+|.
  it("trace distance at half damping", () => {
    const plus: M = [[0.5, 0.5], [0.5, 0.5]];
    const damped = channel(plus, amplitudeDamping(0.5));
    const difference = add(plus, damped.map((row) => row.map((x) => -x)));
    const distance = 0.5 * eigen(difference).values.reduce((s, x) => s + Math.abs(x), 0);
    expectAnswer("trace-distance-at-half-damping", distance);
  });

  // Wootters: roots of the eigenvalues of sqrt(rho) rho~ sqrt(rho).
  it("Werner concurrence", () => {
    const rho = add(
      outer(BELL[3]).map((row) => row.map((x) => 0.5 * x)),
      zeros(4).map((row, i) => row.map((_, j) => (i === j ? 0.5 / 4 : 0))),
    );
    // sigma_y x sigma_y is real: antidiagonal (-1, 1, 1, -1).
    const yy: M = [[0, 0, 0, -1], [0, 0, 1, 0], [0, 1, 0, 0], [-1, 0, 0, 0]];
    const tilde = mul(mul(yy, rho), yy);
    const { values, vectors } = eigen(rho);
    const diagonal = zeros(4).map((row, i) => row.map((_, j) => (i === j ? Math.sqrt(values[i]) : 0)));
    const root = mul(mul(vectors, diagonal), dag(vectors));
    const roots = eigen(mul(mul(root, tilde), root))
      .values.map((x) => Math.sqrt(Math.max(0, x)))
      .sort((a, b) => b - a);
    expectAnswer("werner-concurrence-at-half", Math.max(0, roots[0] - roots[1] - roots[2] - roots[3]));
  });
});
