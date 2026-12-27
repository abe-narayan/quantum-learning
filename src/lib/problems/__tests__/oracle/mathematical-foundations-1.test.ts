import { describe, expect, it } from "vitest";
import { getProblem } from "../../registry";

/** The twelve problems of chunk mathematical-foundations-1. */
const CHUNK = [
  "cauchy-schwarz-check",
  "completeness-relation-sandwich",
  "complex-modulus",
  "eulers-identity",
  "expectation-value-calculation",
  "identify-hermitian-matrix",
  "matrix-product-entry",
  "non-invertible-matrix",
  "outer-product-type",
  "pauli-x-eigenvalue-sum",
  "pauli-z-eigenvalue-product",
  "plus-minus-orthogonality",
];

/** A complex number as [re, im]. */
type C = [number, number];
type M = C[][];

const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const conj = (a: C): C => [a[0], -a[1]];
const abs2 = (a: C): number => a[0] * a[0] + a[1] * a[1];
const real = (x: number): C => [x, 0];
const realMatrix = (rows: number[][]): M => rows.map((row) => row.map(real));

/** <u|v> = sum_i u_i^* v_i */
const inner = (u: C[], v: C[]): C => u.reduce<C>((s, ui, i) => add(s, mul(conj(ui), v[i])), [0, 0]);
/** (mv)_i = sum_j m_ij v_j */
const apply = (m: M, v: C[]): C[] => m.map((row) => row.reduce<C>((s, e, j) => add(s, mul(e, v[j])), [0, 0]));
/** (ab)_ik = sum_j a_ij b_jk */
const matmul = (a: M, b: M): M =>
  a.map((row) => b[0].map((_, k) => row.reduce<C>((s, e, j) => add(s, mul(e, b[j][k])), [0, 0])));
/** (|u><v|)_ij = u_i v_j^* */
const outer = (u: C[], v: C[]): M => u.map((ui) => v.map((vj) => mul(ui, conj(vj))));

/** Roots of l^2 - (tr) l + det = 0 for a real 2x2 matrix with real eigenvalues. */
const eigenvalues = ([[a, b], [c, d]]: number[][]): [number, number] => {
  const tr = a + d;
  const root = Math.sqrt(tr * tr - 4 * (a * d - b * c));
  return [(tr + root) / 2, (tr - root) / 2];
};

const ZERO: C[] = [real(1), real(0)];
const ONE: C[] = [real(0), real(1)];
const PLUS: C[] = [real(Math.SQRT1_2), real(Math.SQRT1_2)];
const MINUS: C[] = [real(Math.SQRT1_2), real(-Math.SQRT1_2)];

/** Every numeric problem of the chunk, recomputed. */
const RECOMPUTED: Record<string, () => number> = {
  // |<u|v>|^2 with u = (1,0), v = (1,1)/sqrt2
  "cauchy-schwarz-check": () => abs2(inner(ZERO, PLUS)),
  // <0| (|0><0| + |1><1|) |1>
  "completeness-relation-sandwich": () => {
    const p0 = outer(ZERO, ZERO);
    const p1 = outer(ONE, ONE);
    const sum = p0.map((row, i) => row.map((e, j) => add(e, p1[i][j])));
    return inner(ZERO, apply(sum, ONE))[0];
  },
  // |3+4i| = sqrt(z z^*)
  "complex-modulus": () => Math.sqrt(mul([3, 4], conj([3, 4]))[0]),
  // <psi|Z|psi> with psi = (sqrt 0.8, sqrt 0.2)
  "expectation-value-calculation": () => {
    const psi = [real(Math.sqrt(0.8)), real(Math.sqrt(0.2))];
    return inner(psi, apply(realMatrix([[1, 0], [0, -1]]), psi))[0];
  },
  // (AB)_11 with A = diag(2,3), B = X
  "matrix-product-entry": () =>
    matmul(
      realMatrix([[2, 0], [0, 3]]),
      realMatrix([[0, 1], [1, 0]]),
    )[0][0][0],
  // lambda_1 + lambda_2 of X, from the characteristic roots
  "pauli-x-eigenvalue-sum": () => {
    const [l1, l2] = eigenvalues([[0, 1], [1, 0]]);
    return l1 + l2;
  },
  // lambda_1 * lambda_2 of Z, from the characteristic roots
  "pauli-z-eigenvalue-product": () => {
    const [l1, l2] = eigenvalues([[1, 0], [0, -1]]);
    return l1 * l2;
  },
  // <+|->
  "plus-minus-orthogonality": () => inner(PLUS, MINUS)[0],
};

/** The 2x2 matrix written as \begin{pmatrix}...\end{pmatrix} in an option's text. */
const parseMatrix = (text: string): M => {
  const body = /\\begin\{pmatrix\}(.*)\\end\{pmatrix\}/.exec(text)?.[1];
  if (!body) throw new Error(`no matrix in: ${text}`);
  return body.split("\\\\").map((row) =>
    row.split("&").map((entry): C => {
      if (entry === "i") return [0, 1];
      if (entry === "-i") return [0, -1];
      const x = Number(entry);
      if (Number.isNaN(x)) throw new Error(`unreadable entry: ${entry}`);
      return [x, 0];
    }),
  );
};

const isHermitian = (m: M): boolean =>
  m.every((row, i) => row.every((e, j) => e[0] === conj(m[j][i])[0] && e[1] === conj(m[j][i])[1]));
const determinant = ([[a, b], [c, d]]: M): C => add(mul(a, d), mul([-1, 0], mul(b, c)));

/** Every multiple-choice problem of the chunk: which option texts are correct. */
const CHOSEN: Record<string, (text: string) => boolean> = {
  // e^{i pi} = cos pi + i sin pi
  "eulers-identity": (text) => {
    const value: Record<string, C> = { "$-1$": [-1, 0], "$1$": [1, 0], "$i$": [0, 1], "$-i$": [0, -1] };
    const v = value[text];
    return Math.hypot(v[0] - Math.cos(Math.PI), v[1] - Math.sin(Math.PI)) < 1e-12;
  },
  "identify-hermitian-matrix": (text) => isHermitian(parseMatrix(text)),
  "non-invertible-matrix": (text) => abs2(determinant(parseMatrix(text))) === 0,
  // |0><1| comes out as a 2x2 array, not a number, a column or a row
  "outer-product-type": (text) => {
    const m = outer(ZERO, ONE);
    return m.length === 2 && m[0].length === 2 && text.startsWith("An operator");
  },
};

describe("oracle: mathematical-foundations-1", () => {
  it("covers every multiple-choice problem in the chunk", () => {
    const choice = CHUNK.filter((slug) => getProblem(slug)?.answer.type === "multiple-choice");
    expect(Object.keys(CHOSEN).sort()).toEqual(choice.sort());
  });

  it.each(Object.keys(CHOSEN))("%s", (slug) => {
    const problem = getProblem(slug);
    if (!problem || problem.question.type !== "multiple-choice" || problem.answer.type !== "multiple-choice") {
      throw new Error(`multiple-choice problem missing: ${slug}`);
    }
    const right = problem.question.options.filter((option) => CHOSEN[slug](option.text));
    expect(right.map((option) => option.id)).toEqual([problem.answer.correctOptionId]);
  });

  it("covers every numeric problem in the chunk", () => {
    const numeric = CHUNK.filter((slug) => {
      const problem = getProblem(slug);
      if (!problem) throw new Error(`problem missing: ${slug}`);
      return problem.answer.type === "numeric";
    });
    expect(Object.keys(RECOMPUTED).sort()).toEqual(numeric.sort());
  });

  it.each(Object.keys(RECOMPUTED))("%s", (slug) => {
    const answer = getProblem(slug)?.answer;
    if (!answer || answer.type !== "numeric") throw new Error(`numeric problem missing: ${slug}`);
    expect(Math.abs(answer.value - RECOMPUTED[slug]())).toBeLessThanOrEqual(answer.tolerance ?? 0);
  });
});
