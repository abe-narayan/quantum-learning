import { describe, expect, it } from "vitest";
import { getProblem } from "../../registry";

// Independent oracle for the numeric problems of chunk identical-particles.
// All states here are real, so plain number arrays suffice and no project
// quantum helper is used.

const basis = (dim: number, i: number): number[] => Array.from({ length: dim }, (_, k) => (k === i ? 1 : 0));
const kron = (a: number[], b: number[]): number[] => a.flatMap((x) => b.map((y) => x * y));
const add = (a: number[], b: number[], sign = 1): number[] => a.map((v, i) => v + sign * b[i]);
const norm = (v: number[]): number => Math.hypot(...v);

/** P₁₂ as an explicit dim²×dim² permutation matrix, |i j⟩ → |j i⟩. */
function swap(psi: number[], dim: number): number[] {
  const matrix: number[][] = Array.from({ length: dim * dim }, (_, row) =>
    Array.from({ length: dim * dim }, (_, col) =>
      Math.floor(row / dim) === col % dim && row % dim === Math.floor(col / dim) ? 1 : 0,
    ),
  );
  return matrix.map((r) => r.reduce((s, m, k) => s + m * psi[k], 0));
}

/** Fill subshells in order of n+l, then n, each holding 2(2l+1) electrons. */
function subshellOccupancy(electrons: number): Map<string, number> {
  const shells: { n: number; l: number }[] = [];
  for (let n = 1; n <= 7; n++) for (let l = 0; l < n; l++) shells.push({ n, l });
  shells.sort((a, b) => a.n + a.l - (b.n + b.l) || a.n - b.n);
  const out = new Map<string, number>();
  let left = electrons;
  for (const { n, l } of shells) {
    const taken = Math.min(left, 2 * (2 * l + 1));
    out.set(`${n}${"spdfghi"[l]}`, taken);
    left -= taken;
  }
  return out;
}

/** Count the distinct (l, m, spin) states of shell n by enumeration. */
function shellStates(n: number): number {
  let count = 0;
  const spins = ["up", "down"];
  for (let l = 0; l < n; l++) for (let m = -l; m <= l; m++) count += spins.length;
  return count;
}

function expectStored(slug: string, computed: number): void {
  const problem = getProblem(slug);
  expect(problem, slug).toBeDefined();
  const answer = problem!.answer;
  if (answer.type !== "numeric") throw new Error(`${slug} is not numeric`);
  expect(Math.abs(answer.value - computed), slug).toBeLessThanOrEqual(answer.tolerance ?? 1e-9);
}

describe("oracle: identical-particles numeric problems", () => {
  const ket01 = kron(basis(2, 0), basis(2, 1));
  const ket10 = kron(basis(2, 1), basis(2, 0));

  it("antisymmetric-eigenvalue-check: ‖ψ + Pψ‖ for ψ = (|01⟩−|10⟩)/√2", () => {
    const psi = add(ket01, ket10, -1).map((v) => v / Math.SQRT2);
    expectStored("antisymmetric-eigenvalue-check", norm(add(psi, swap(psi, 2))));
  });

  it("product-state-not-eigenstate: ‖ψ − Pψ‖ for ψ = |0⟩⊗|1⟩ in three states", () => {
    const psi = kron(basis(3, 0), basis(3, 1));
    expectStored("product-state-not-eigenstate", norm(add(psi, swap(psi, 3), -1)));
    // Neither eigenvalue: the +1 and −1 residuals are both nonzero.
    expect(norm(add(psi, swap(psi, 3)))).toBeCloseTo(Math.SQRT2, 12);
    // The prompt's reference values: ‖ψ − Pψ‖ is 0 on a symmetric state, 2 on an antisymmetric one.
    const anti = add(psi, swap(psi, 3), -1).map((v) => v / Math.SQRT2);
    expect(norm(add(anti, swap(anti, 3), -1))).toBeCloseTo(2, 12);
    const sym = add(psi, swap(psi, 3)).map((v) => v / Math.SQRT2);
    expect(norm(add(sym, swap(sym, 3), -1))).toBeCloseTo(0, 12);
  });

  it("zero-vector-is-exact: antisymmetrize a generic normalized a with itself, via P₁₂", () => {
    const unit = (raw: number[]): number[] => raw.map((v) => v / norm(raw));
    const antisymmetrized = (x: number[], y: number[]): number[] => add(kron(x, y), swap(kron(x, y), 3), -1);
    const a = unit([0.3, -1.7, 2.9]);
    expectStored("zero-vector-is-exact", norm(antisymmetrized(a, a)));

    // Control, and the lesson's Gram result: for b ≠ a the length is √(2(1 − s²)), and the
    // normalized state equals the one built from a and the part of b orthogonal to a.
    const b = unit([1.1, 0.4, -0.2]);
    const s = a.reduce((sum, v, i) => sum + v * b[i], 0);
    expect(norm(antisymmetrized(a, b))).toBeCloseTo(Math.sqrt(2 * (1 - s * s)), 12);
    const perp = unit(add(b, a.map((v) => s * v), -1));
    const fromB = unit(antisymmetrized(a, b));
    const fromPerp = unit(antisymmetrized(a, perp));
    expect(norm(add(fromB, fromPerp, -1))).toBeLessThan(1e-12);
  });

  it("oxygen-2p-electron-count: 8 electrons filled by subshell capacity 2(2l+1)", () => {
    expectStored("oxygen-2p-electron-count", subshellOccupancy(8).get("2p")!);
  });

  it("shell-capacity-n-equals-4: number of (l, m, spin) states with n = 4", () => {
    expectStored("shell-capacity-n-equals-4", shellStates(4));
  });
});
