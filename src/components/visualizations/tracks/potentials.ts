/**
 * One electron in five potentials, in eV and nm, so that all five share one
 * energy axis and one length scale. Levels and states are closed forms, except
 * the finite well, whose matching condition is solved by bisection.
 */

/** ħ²/2m for an electron, in eV nm². */
export const HBAR2_2M = 0.0380998;
/** e²/4πε₀, in eV nm. */
export const COULOMB = 1.439964;
export const BOHR_RADIUS = 0.0529177;
export const RYDBERG = 13.6;

export const BOX = { width: 0.6 } as const;
export const OSCILLATOR = { hbarOmega: 2 } as const;
export const FINITE = { depth: 10, width: 0.6 } as const;
export const BARRIER = { height: 5, width: 0.2 } as const;

/** n = 1, 2, 3, … */
export const boxEnergy = (n: number) => HBAR2_2M * ((n * Math.PI) / BOX.width) ** 2;

export function boxState(n: number, x: number) {
  const half = BOX.width / 2;
  return Math.abs(x) >= half ? 0 : Math.sin((n * Math.PI * (x + half)) / BOX.width);
}

/** n = 0, 1, 2, … */
export const oscillatorEnergy = (n: number) => OSCILLATOR.hbarOmega * (n + 0.5);

/* sqrt(ħ/mω): the length on which the oscillator's states are measured. */
const OSCILLATOR_LENGTH = Math.sqrt((2 * HBAR2_2M) / OSCILLATOR.hbarOmega);

export const oscillatorPotential = (x: number) => (OSCILLATOR.hbarOmega / 2) * (x / OSCILLATOR_LENGTH) ** 2;

/** Unnormalized: Hₙ(ξ) exp(−ξ²/2). */
export function oscillatorState(n: number, x: number) {
  const xi = x / OSCILLATOR_LENGTH;
  let previous = 0;
  let value = 1;
  for (let k = 0; k < n; k++) [previous, value] = [value, 2 * xi * value - 2 * k * previous];
  return value * Math.exp(-(xi * xi) / 2);
}

export type FiniteState = { n: number; energy: number; k: number; kappa: number };

/** Every bound state of the finite well, lowest first. */
export function finiteStates(depth: number = FINITE.depth, width: number = FINITE.width): FiniteState[] {
  const a = width / 2;
  // z = ka runs up to z0, and there is one state in each quarter turn below it.
  const z0 = a * Math.sqrt(depth / HBAR2_2M);
  return Array.from({ length: Math.ceil((2 * z0) / Math.PI) }, (_, i) => {
    const even = i % 2 === 0;
    /* z tan z = q for even states, −z cot z = q for odd ones, without the poles. */
    const gap = (z: number) => {
      const q = Math.sqrt(Math.max(0, z0 * z0 - z * z));
      return even ? z * Math.sin(z) - q * Math.cos(z) : z * Math.cos(z) + q * Math.sin(z);
    };
    let lo = (i * Math.PI) / 2;
    let hi = Math.min(((i + 1) * Math.PI) / 2, z0);
    const below = Math.sign(gap(lo));
    for (let step = 0; step < 60; step++) {
      const mid = (lo + hi) / 2;
      if (Math.sign(gap(mid)) === below) lo = mid;
      else hi = mid;
    }
    const k = lo / a;
    const energy = HBAR2_2M * k * k - depth;
    return { n: i + 1, energy, k, kappa: Math.sqrt(-energy / HBAR2_2M) };
  });
}

export function finiteState({ n, k, kappa }: FiniteState, x: number, width: number = FINITE.width) {
  const a = width / 2;
  const wave = n % 2 ? Math.cos : Math.sin;
  if (Math.abs(x) <= a) return wave(k * x);
  return wave(k * Math.sign(x) * a) * Math.exp(-kappa * (Math.abs(x) - a));
}

/**
 * An electron of energy E > 0 (E ≠ V₀) arriving from the left at the barrier.
 * `density` is |ψ(x)|² for an incoming wave of size 1.
 */
export function barrierState(energy: number) {
  const { height, width } = BARRIER;
  const half = width / 2;
  const k = Math.sqrt(energy / HBAR2_2M);
  const under = energy < height;
  const q = Math.sqrt(Math.abs(height - energy) / HBAR2_2M);
  const cos = under ? Math.cosh : Math.cos;
  const sin = under ? Math.sinh : Math.sin;
  const sign = under ? 1 : -1;

  /* Right of the barrier ψ = exp(ik(x − half)). The real and imaginary parts
     are two real solutions, carried leftward with their slopes. */
  const inside = (x: number) => {
    const d = x - half;
    const c = cos(q * d);
    const s = sin(q * d) / q;
    return { re: c, im: k * s, dre: sign * q * q * s, dim: k * c };
  };
  const edge = inside(-half);
  const at = (x: number): [number, number] => {
    if (x >= half) return [Math.cos(k * (x - half)), Math.sin(k * (x - half))];
    if (x >= -half) {
      const { re, im } = inside(x);
      return [re, im];
    }
    const d = x + half;
    return [
      edge.re * Math.cos(k * d) + (edge.dre / k) * Math.sin(k * d),
      edge.im * Math.cos(k * d) + (edge.dim / k) * Math.sin(k * d),
    ];
  };

  // The part of the left-hand wave that travels right: (ψ + ψ′/ik) / 2.
  const incoming = ((edge.re + edge.dim / k) / 2) ** 2 + ((edge.im - edge.dre / k) / 2) ** 2;
  const reflected = ((edge.re - edge.dim / k) / 2) ** 2 + ((edge.im + edge.dre / k) / 2) ** 2;

  return {
    transmission: 1 / incoming,
    reflection: reflected / incoming,
    density: (x: number) => {
      const [re, im] = at(x);
      return (re * re + im * im) / incoming;
    },
  };
}

export const hydrogenEnergy = (n: 1 | 2 | 3) => -RYDBERG / (n * n);

/** u(r) = r R(r) for the s states 1s, 2s and 3s, normalized, r in Bohr radii. */
export function hydrogenState(n: 1 | 2 | 3, r: number) {
  if (n === 1) return 2 * r * Math.exp(-r);
  if (n === 2) return (r * (2 - r) * Math.exp(-r / 2)) / (2 * Math.SQRT2);
  return (2 / (3 * Math.sqrt(3))) * r * (1 - (2 * r) / 3 + (2 * r * r) / 27) * Math.exp(-r / 3);
}
