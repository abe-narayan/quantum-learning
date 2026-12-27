/**
 * The finite square well V = −V₀ for |x| < a and 0 outside, with ħ = m = 1.
 * Bound states by bisection on k tan(ka) = κ (even) and −k cot(ka) = κ (odd).
 */
export type WellState = { energy: number; k: number; kappa: number; even: boolean };

/** Every bound state, lowest first. */
export function wellStates(a: number, v0: number): WellState[] {
  // z = ka runs up to z0, with one state in each quarter turn below it.
  const z0 = a * Math.sqrt(2 * v0);
  return Array.from({ length: Math.ceil((2 * z0) / Math.PI) }, (_, i) => {
    const even = i % 2 === 0;
    const gap = (z: number) => {
      const q = Math.sqrt(Math.max(0, z0 * z0 - z * z));
      return even ? z * Math.sin(z) - q * Math.cos(z) : z * Math.cos(z) + q * Math.sin(z);
    };
    let lo = (i * Math.PI) / 2;
    let hi = Math.min(((i + 1) * Math.PI) / 2, z0);
    const below = Math.sign(gap(lo + 1e-12));
    for (let step = 0; step < 60; step++) {
      const mid = (lo + hi) / 2;
      if (Math.sign(gap(mid)) === below) lo = mid;
      else hi = mid;
    }
    const k = lo / a;
    const energy = (k * k) / 2 - v0;
    return { energy, k, kappa: Math.sqrt(-2 * energy), even };
  });
}

/** The normalized wavefunction of one bound state. */
export function wellWave({ k, kappa, even }: WellState, a: number, x: number) {
  const overlap = Math.sin(2 * k * a) / (2 * k);
  const edge = even ? Math.cos(k * a) : Math.sin(k * a);
  const norm = Math.sqrt(a + (even ? overlap : -overlap) + (edge * edge) / kappa);
  const wave = even ? Math.cos : Math.sin;
  if (Math.abs(x) <= a) return wave(k * x) / norm;
  return (wave(k * Math.sign(x) * a) * Math.exp(-kappa * (Math.abs(x) - a))) / norm;
}
