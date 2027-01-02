/**
 * A particle in the potential of two neighbouring dots, in natural units
 * (ħ = m = 1), solved by finite differences with ψ = 0 at the ends of the box.
 */

/** The dots sit at x = ±DOT. */
export const DOT = 1.5;
/* The outer walls stay the same whatever the barrier between the dots is. */
const WALL = 0.6 * DOT ** 4;
const BOX = 4;
const POINTS = 399;
const STEP = (2 * BOX) / (POINTS + 1);
const OFF = -0.5 / STEP ** 2;

export const GRID: readonly number[] = Array.from({ length: POINTS }, (_, i) => -BOX + STEP * (i + 1));

/** V(x) for a barrier of the given height at x = 0, zero at the two dots. */
export function dotPotential(barrier: number, x: number) {
  const u = (x / DOT) ** 2 - 1;
  return (Math.abs(x) < DOT ? barrier : WALL) * u * u;
}

/* How many eigenvalues of the tridiagonal Hamiltonian lie below `energy`. */
function below(diagonal: readonly number[], energy: number) {
  let count = 0;
  let pivot = 1;
  for (let i = 0; i < diagonal.length; i++) {
    pivot = diagonal[i] - energy - (i ? (OFF * OFF) / pivot : 0) || 1e-300;
    if (pivot < 0) count++;
  }
  return count;
}

/* Inverse iteration at a known eigenvalue. The result has Σψ² STEP = 1. */
function eigenvector(diagonal: readonly number[], energy: number) {
  let v = diagonal.map((_, i) => 1 + i / POINTS);
  for (let pass = 0; pass < 3; pass++) {
    const pivots: number[] = [];
    const rhs = v.slice();
    for (let i = 0; i < POINTS; i++) {
      const factor = i ? OFF / pivots[i - 1] : 0;
      pivots[i] = diagonal[i] - energy - factor * OFF || 1e-300;
      if (i) rhs[i] -= factor * rhs[i - 1];
    }
    for (let i = POINTS - 1; i >= 0; i--) v[i] = (rhs[i] - (i < POINTS - 1 ? OFF * v[i + 1] : 0)) / pivots[i];
    const norm = Math.sqrt(v.reduce((sum, a) => sum + a * a * STEP, 0));
    v = v.map((a) => a / norm);
  }
  return v;
}

/**
 * The two lowest states, and the two made from them that sit mostly in one dot
 * each: (ψ₀ + ψ₁)/√2 on the left and (ψ₀ − ψ₁)/√2 on the right.
 */
export function dotStates(barrier: number) {
  const diagonal = GRID.map((x) => 1 / STEP ** 2 + dotPotential(barrier, x));
  const [e0, e1] = [0, 1].map((n) => {
    let lo = 0;
    let hi = 20;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (below(diagonal, mid) > n) hi = mid;
      else lo = mid;
    }
    return (lo + hi) / 2;
  });
  let even = eigenvector(diagonal, e0);
  let odd = eigenvector(diagonal, e1);
  // Fix the signs: ψ₀ positive, ψ₁ positive in the left dot.
  const left = GRID.findIndex((x) => x >= -DOT);
  if (even[left] < 0) even = even.map((a) => -a);
  if (odd[left] < 0) odd = odd.map((a) => -a);
  return {
    energies: [e0, e1] as const,
    left: even.map((a, i) => (a + odd[i]) / Math.SQRT2),
    right: even.map((a, i) => (a - odd[i]) / Math.SQRT2),
  };
}
