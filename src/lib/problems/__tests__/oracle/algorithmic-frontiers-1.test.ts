import { describe, expect, it } from "vitest";
import { getProblem } from "../../registry";

// Independent oracle for the numeric problems of chunk algorithmic-frontiers-1.
// Small explicit complex matrices, written here so no project helper is trusted.

type C = [number, number];
type M = C[][];

const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const times = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const real = (rows: number[][]): M => rows.map((row) => row.map((v): C => [v, 0]));
const mm = (a: M, b: M): M =>
  a.map((row) => b[0].map((_, j) => row.reduce<C>((sum, v, k) => add(sum, times(v, b[k][j])), [0, 0])));
const kron = (a: M, b: M): M =>
  a.flatMap((ra) => b.map((rb) => ra.flatMap((x) => rb.map((y) => times(x, y)))));

const I2 = real([[1, 0], [0, 1]]);
const X = real([[0, 1], [1, 0]]);
const Z = real([[1, 0], [0, -1]]);
const P0 = real([[1, 0], [0, 0]]);
const P1 = real([[0, 0], [0, 1]]);

/** PREPARE† · SELECT · PREPARE with ancilla first, for A = a0 X + a1 Z. */
function lcu(a0: number, a1: number): M {
  const c = Math.sqrt(a0 / (a0 + a1));
  const s = Math.sqrt(a1 / (a0 + a1));
  const prep = kron(real([[c, -s], [s, c]]), I2);
  const prepDagger = kron(real([[c, s], [-s, c]]), I2);
  const branch0 = kron(P0, X);
  const branch1 = kron(P1, Z);
  const select = branch0.map((row, i) => row.map((v, j) => add(v, branch1[i][j])));
  return mm(prepDagger, mm(select, prep));
}

/** (0,0) entry of e^{i phi0 Z} prod_k [W(x) e^{i phik Z}]. */
function qsp(x: number, phis: number[]): C {
  const s = Math.sqrt(1 - x * x);
  const w: M = [[[x, 0], [0, s]], [[0, s], [x, 0]]];
  const phase = (p: number): M => [
    [[Math.cos(p), Math.sin(p)], [0, 0]],
    [[0, 0], [Math.cos(p), -Math.sin(p)]],
  ];
  return phis.slice(1).reduce((u, p) => mm(mm(u, w), phase(p)), phase(phis[0]))[0][0];
}

// A non-Hermitian A = W diag(0.5, 0.9) V^T and its real unitary dilation U,
// ancilla first: [[A, W C W^T], [V C V^T, -A^T]] with C = sqrt(1 - S^2).
const rot = (t: number): M => real([[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]]);
const transpose = (a: M): M => a[0].map((_, j) => a.map((row) => row[j]));
const diag = (a: number, b: number): M => real([[a, 0], [0, b]]);
const W = rot(0.3);
const V = rot(-1.1);
const A = mm(mm(W, diag(0.5, 0.9)), transpose(V));
const cosines = diag(Math.sqrt(0.75), Math.sqrt(0.19));
const upperRight = mm(mm(W, cosines), transpose(W));
const lowerLeft = mm(mm(V, cosines), transpose(V));
const U: M = [
  ...A.map((row, i) => [...row, ...upperRight[i]]),
  ...lowerLeft.map((row, i) => [...row, ...transpose(A)[i].map((v): C => [-v[0], -v[1]])]),
];

/** Ancilla-zero block of the QSVT sequence built from the QSP phases `phis`. */
function qsvtBlock(phis: number[]): M {
  const d = phis.length - 1;
  const shifted = phis.map((p, k) =>
    k === 0 ? p + ((2 * d - 1) * Math.PI) / 4 : k === d ? p - Math.PI / 4 : p - Math.PI / 2,
  );
  const gate = (p: number): M =>
    kron([[[Math.cos(p), Math.sin(p)], [0, 0]], [[0, 0], [Math.cos(p), -Math.sin(p)]]], I2);
  let seq = gate(shifted[0]);
  for (let k = 1; k <= d; k++) seq = mm(mm(seq, (d - k) % 2 === 0 ? U : transpose(U)), gate(shifted[k]));
  return seq.slice(0, 2).map((row) => row.slice(0, 2));
}

function stored(slug: string): { value: number; tolerance: number } {
  const problem = getProblem(slug);
  if (!problem || problem.answer.type !== "numeric") throw new Error(`not a numeric problem: ${slug}`);
  return { value: problem.answer.value, tolerance: problem.answer.tolerance ?? 0 };
}

function agrees(slug: string, computed: number) {
  const { value, tolerance } = stored(slug);
  expect(Math.abs(computed - value), `${slug}: oracle ${computed}, stored ${value}`).toBeLessThanOrEqual(tolerance);
}

describe("oracle: algorithmic-frontiers-1 numeric problems", () => {
  it("subnormalization factor of the 2X+Z block", () => {
    // c = M_ij / block_ij for the ancilla-|0> block of the explicit LCU unitary.
    const u = lcu(2, 1);
    const target = [[1, 2], [2, -1]];
    const c = target[0][0] / u[0][0][0];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) expect(u[i][j][0] * c).toBeCloseTo(target[i][j], 12);
    agrees("block-encoding-subnormalization-factor-of-a-unitary-block", c);
  });

  it("PREPARE register size for five terms", () => {
    // smallest k with 2^k >= 5
    let k = 0;
    while (2 ** k < 5) k++;
    agrees("lcu-prepare-register-size", k);
  });

  it("post-selection probability for |+>", () => {
    // squared norm of the ancilla-|0> amplitudes of U |0>|+>
    const r = Math.SQRT1_2;
    const out = mm(lcu(0.5, 0.5), real([[r], [r], [0], [0]]));
    const p = out[0][0][0] ** 2 + out[0][0][1] ** 2 + out[1][0][0] ** 2 + out[1][0][1] ** 2;
    agrees("lcu-success-probability-plus-state", p);
  });

  it("degree-1 QSP real part", () => {
    // Re <0| e^{i pi/6 Z} W(0.4) e^{i pi/6 Z} |0>
    agrees("qsp-d1-phase-sum-real-part", qsp(0.4, [Math.PI / 6, Math.PI / 6])[0]);
  });

  it("degree-2 QSP collapsed constant", () => {
    // Im <0| W(x) e^{i pi/2 Z} W(x) |0>, the same at every x
    for (const x of [-0.8, 0, 0.3, 0.7, 1]) {
      const entry = qsp(x, [0, Math.PI / 2, 0]);
      expect(entry[0]).toBeCloseTo(0, 12);
      agrees("qsp-d2-degree-collapse-imaginary-part", entry[1]);
    }
  });

  it("QSVT circuit realizes the QSP polynomial on the singular values", () => {
    // The lesson's theorem: QSP phases shifted by fixed offsets, U acting first.
    for (const phis of [[0.2, 0.9, -0.4], [0.7, -0.3, 1.1, 0.5]]) {
      const d = phis.length - 1;
      const block = qsvtBlock(phis);
      const left = d % 2 === 0 ? V : W;
      const [p5, p9] = [qsp(0.5, phis), qsp(0.9, phis)];
      const want = mm(mm(left, [[p5, [0, 0]], [[0, 0], p9]]), transpose(V));
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 2; j++)
          for (let part = 0; part < 2; part++) expect(block[i][j][part]).toBeCloseTo(want[i][j][part], 12);
    }
  });

  it("QSVT polynomial value at sigma = 0.5", () => {
    // 1 - x^2/2 + x^4/24 = 49/64 - (11/48) T2 + T4/192, and all-zero QSP phases
    // give T_d, so run the d = 2 and d = 4 circuits and read <v|block|v> at 0.5.
    const t2 = qsvtBlock([0, 0, 0]);
    const t4 = qsvtBlock([0, 0, 0, 0, 0]);
    const combined: M = t2.map((row, i) =>
      row.map((v, j): C => [
        (i === j ? 49 / 64 : 0) - (11 / 48) * v[0] + t4[i][j][0] / 192,
        -(11 / 48) * v[1] + t4[i][j][1] / 192,
      ]),
    );
    const value = mm(mm(transpose(V), combined), V)[0][0];
    expect(value[1]).toBeCloseTo(0, 12);
    agrees("qsvt-polynomial-value-at-a-singular-value", value[0]);
  });
});
