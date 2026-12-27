/**
 * The energy spectrum of a particle in a finite square well (ħ = m = 1), and
 * how a wave packet's probability is spread over it. Three bound states below
 * zero and a continuum from zero up, so both halves of the spectral theorem
 * appear in one operator. Server only: the figure gets the sampled points.
 */

export const WELL = { depth: 8, halfWidth: 1 } as const;
export const PACKET = { center: 1, width: 0.5, momentum: 2 } as const;
/** Energy of the continuum state that is drawn. */
export const SCATTERING_ENERGY = 4;
/** Half the span of position that is drawn. */
export const X_MAX = 3;

export type Point = [number, number];
type Wave = (x: number) => number;

const { depth: V0, halfWidth: a } = WELL;

/* The packet, sampled once, out to where it is below 1e-20. */
const DX = 0.01;
const packet = Array.from({ length: 2001 }, (_, i) => {
  const x = -10 + i * DX;
  const { center, width, momentum } = PACKET;
  const size = (2 * Math.PI * width ** 2) ** -0.25 * Math.exp(-((x - center) ** 2) / (4 * width ** 2));
  return { x, re: size * Math.cos(momentum * x), im: size * Math.sin(momentum * x) };
});

/* |⟨φ|ψ⟩|² for a real wave φ. */
function weight(wave: Wave) {
  let re = 0;
  let im = 0;
  for (const sample of packet) {
    const value = wave(sample.x);
    re += value * sample.re;
    im += value * sample.im;
  }
  return (re * re + im * im) * DX * DX;
}

function root(f: (z: number) => number, lo: number, hi: number) {
  const sign = Math.sign(f(lo));
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (Math.sign(f(mid)) === sign) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** The normalized bound states, lowest first. Parity alternates, starting even. */
export function boundStates(): { energy: number; wave: Wave }[] {
  const z0 = a * Math.sqrt(2 * V0);
  return Array.from({ length: Math.ceil((2 * z0) / Math.PI) }, (_, n) => {
    const even = n % 2 === 0;
    // z = qa. Matching value and slope at x = a gives one equation per parity.
    const z = root(
      (t) => {
        const w = Math.sqrt(z0 * z0 - t * t);
        return even ? t * Math.sin(t) - w * Math.cos(t) : t * Math.cos(t) + w * Math.sin(t);
      },
      (n * Math.PI) / 2 + 1e-9,
      Math.min(((n + 1) * Math.PI) / 2, z0) - 1e-9,
    );
    const q = z / a;
    const kappa = Math.sqrt(z0 * z0 - z * z) / a;
    const inside = even ? (x: number) => Math.cos(q * x) : (x: number) => Math.sin(q * x);
    const edge = inside(a);
    const half = a / 2 + ((even ? 1 : -1) * Math.sin(2 * q * a)) / (4 * q);
    const scale = 1 / Math.sqrt(2 * (half + (edge * edge) / (2 * kappa)));
    return {
      energy: (q * q) / 2 - V0,
      wave: (x: number) =>
        scale * (Math.abs(x) <= a ? inside(x) : (x > 0 || even ? 1 : -1) * edge * Math.exp(-kappa * (Math.abs(x) - a))),
    };
  });
}

/** The even and odd scattering states of wavenumber k, normalized to δ(k − k′). */
function scatteringStates(k: number): [Wave, Wave] {
  const q = Math.sqrt(k * k + 2 * V0);
  const cos = Math.cos(q * a);
  const sin = Math.sin(q * a);
  const r = q / k;
  const inEven = 1 / Math.sqrt(Math.PI * (cos * cos + (r * sin) ** 2));
  const inOdd = 1 / Math.sqrt(Math.PI * (sin * sin + (r * cos) ** 2));
  const shiftEven = Math.atan2(r * sin, cos) - k * a;
  const shiftOdd = Math.atan2(sin, r * cos) - k * a;
  const out = 1 / Math.sqrt(Math.PI);
  return [
    (x) => (Math.abs(x) <= a ? inEven * Math.cos(q * x) : out * Math.cos(k * Math.abs(x) + shiftEven)),
    (x) => (Math.abs(x) <= a ? inOdd * Math.sin(q * x) : out * Math.sign(x) * Math.sin(k * Math.abs(x) + shiftOdd)),
  ];
}

/* A wave as points on its level, scaled to 0.9 energy units high. */
function onLevel(wave: Wave, level: number): Point[] {
  const xs = Array.from({ length: 201 }, (_, i) => -X_MAX + (i * X_MAX) / 100);
  const values = xs.map(wave);
  const scale = 0.9 / Math.max(...values.map(Math.abs));
  return xs.map((x, i) => [Number(x.toFixed(3)), Number((level + scale * values[i]).toFixed(3))]);
}

/**
 * `cumulative` is ⟨ψ|E(λ)ψ⟩ above zero energy, as [probability, λ] up to
 * λ = `top`. Below zero it is the staircase of the bound weights.
 */
export function wellSpectrum(top: number) {
  const bound = boundStates().map(({ energy, wave }) => ({
    energy,
    weight: weight(wave),
    wave: onLevel(wave, energy),
  }));

  const density = (k: number) => scatteringStates(k).reduce((sum, wave) => sum + weight(wave), 0);
  const steps = Math.ceil(Math.sqrt(2 * top) / 0.025);
  const dk = Math.sqrt(2 * top) / steps;
  let total = bound.reduce((sum, state) => sum + state.weight, 0);
  // The density vanishes at k = 0 for this well.
  let previous = 0;
  const cumulative: Point[] = [[total, 0]];
  for (let i = 1; i <= steps; i++) {
    const k = i * dk;
    const next = density(k);
    total += ((previous + next) / 2) * dk;
    previous = next;
    cumulative.push([Number(total.toFixed(5)), Number(((k * k) / 2).toFixed(4))]);
  }

  return {
    bound,
    cumulative,
    scattering: onLevel(scatteringStates(Math.sqrt(2 * SCATTERING_ENERGY))[0], SCATTERING_ENERGY),
  };
}

export type WellSpectrum = ReturnType<typeof wellSpectrum>;
