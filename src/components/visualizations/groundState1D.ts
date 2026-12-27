/**
 * The lowest eigenstate of H = p²/2 + V(x), with m = ħ = 1, on a fine grid.
 * The three-point kinetic term makes H tridiagonal, so the energy comes from
 * bisection on the Sturm count and ψ from inverse iteration. At the default
 * spacing the energy is good to about 1e-6 for the wells the Approximation
 * Methods lessons use, which is the number of figures they print.
 */
export function groundState1D(potential: (x: number) => number, half = 7, spacing = 0.002) {
  const n = Math.round((2 * half) / spacing) - 1;
  const x = Array.from({ length: n }, (_, i) => -half + (i + 1) * spacing);
  const diagonal = x.map((v) => 1 / spacing ** 2 + potential(v));
  const off = -0.5 / spacing ** 2;

  /* Whether any eigenvalue lies below `energy`: a negative pivot of H − E. */
  const anyBelow = (energy: number) => {
    let pivot = diagonal[0] - energy;
    for (let i = 1; i < n && pivot > 0; i += 1) pivot = diagonal[i] - energy - off ** 2 / pivot;
    return pivot <= 0;
  };

  let low = Math.min(...x.map(potential));
  let high = low + 100;
  for (let i = 0; i < 48; i += 1) {
    const mid = (low + high) / 2;
    if (anyBelow(mid)) high = mid;
    else low = mid;
  }
  const energy = (low + high) / 2;

  // Solving (H − E)ψ' = ψ twice, with E just under the eigenvalue.
  let psi: number[] = new Array(n).fill(1);
  const shift = energy - 1e-7;
  for (let pass = 0; pass < 2; pass += 1) {
    const upper = new Array<number>(n);
    const solved = new Array<number>(n);
    let pivot = diagonal[0] - shift;
    upper[0] = off / pivot;
    solved[0] = psi[0] / pivot;
    for (let i = 1; i < n; i += 1) {
      pivot = diagonal[i] - shift - off * upper[i - 1];
      upper[i] = off / pivot;
      solved[i] = (psi[i] - off * solved[i - 1]) / pivot;
    }
    for (let i = n - 2; i >= 0; i -= 1) solved[i] -= upper[i] * solved[i + 1];
    const norm = Math.sqrt(solved.reduce((sum, v) => sum + v * v, 0) * spacing);
    psi = solved.map((v) => v / norm);
  }

  return { energy, x, psi };
}
