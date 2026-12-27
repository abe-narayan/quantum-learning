/**
 * Hydrogen orbitals in atomic units (lengths in Bohr radii a0), n = 1..3.
 *
 * Pure functions, no React. psi_nlm = R_nl(r) * Y_real(theta, phi), with
 *
 *   R_nl(r) = sqrt[(2/n)^3 (n-l-1)! / (2n (n+l)!)] e^(-rho/2) rho^l L_(n-l-1)^(2l+1)(rho),
 *   rho = 2r/n,
 *
 * normalised so the integral of r^2 R^2 dr is 1, and the nine real spherical
 * harmonics with the integral of Y^2 over the sphere equal to 1. Both are
 * checked against closed forms in `__tests__/hydrogen.test.ts`.
 */

import { mulberry32 } from "@/lib/random";

/** Hydrogen ionization energy in eV, ignoring the reduced-mass correction. */
export const IONIZATION_ENERGY_EV = 13.6057;

export const BOHR_RADIUS_NM = 0.0529177;

export type AngularKind = "s" | "pz" | "px" | "py" | "dz2" | "dxz" | "dyz" | "dxy" | "dx2y2";

export interface Orbital {
  id: string;
  n: number;
  l: number;
  kind: AngularKind;
  /** "s", "p" or "d". */
  letter: string;
  /** The angular label, "z2", "xy", ... Empty for s. */
  sub: string;
  /** Plain-text name, e.g. "3d_xy". */
  name: string;
  /** How a screen reader should say it, e.g. "3d x y". */
  spoken: string;
}

function orbital(n: number, kind: AngularKind): Orbital {
  const letter = kind[0] === "d" ? "d" : kind[0] === "p" ? "p" : "s";
  const l = letter === "s" ? 0 : letter === "p" ? 1 : 2;
  const sub = kind === "s" ? "" : kind === "dx2y2" ? "x2-y2" : kind.slice(1);
  const spokenSub: Record<string, string> = {
    "": "",
    x: " x",
    y: " y",
    z: " z",
    z2: " z squared",
    xz: " x z",
    yz: " y z",
    xy: " x y",
    "x2-y2": " x squared minus y squared",
  };
  return {
    id: `${n}${kind}`,
    n,
    l,
    kind,
    letter,
    sub,
    name: sub ? `${n}${letter}_${sub}` : `${n}${letter}`,
    spoken: `${n}${letter}${spokenSub[sub]}`,
  };
}

/** The 14 real orbitals with n <= 3, in picker order: by n, then s, p, d. */
export const ORBITALS: readonly Orbital[] = [
  orbital(1, "s"),
  orbital(2, "s"),
  orbital(2, "px"),
  orbital(2, "py"),
  orbital(2, "pz"),
  orbital(3, "s"),
  orbital(3, "px"),
  orbital(3, "py"),
  orbital(3, "pz"),
  orbital(3, "dz2"),
  orbital(3, "dxz"),
  orbital(3, "dyz"),
  orbital(3, "dxy"),
  orbital(3, "dx2y2"),
];

export function orbitalById(id: string): Orbital {
  const found = ORBITALS.find((o) => o.id === id);
  if (!found) throw new Error(`Unknown hydrogen orbital id: ${id}`);
  return found;
}

// ---------------------------------------------------------------------------
// Radial part
// ---------------------------------------------------------------------------

function factorial(k: number): number {
  let out = 1;
  for (let i = 2; i <= k; i++) out *= i;
  return out;
}

/** Generalized Laguerre polynomial L_k^alpha(x) by the three-term recurrence. */
function laguerre(k: number, alpha: number, x: number): number {
  if (k === 0) return 1;
  let previous = 1;
  let current = 1 + alpha - x;
  for (let j = 1; j < k; j++) {
    const next = ((2 * j + 1 + alpha - x) * current - (j + alpha) * previous) / (j + 1);
    previous = current;
    current = next;
  }
  return current;
}

/** R_nl(r), r in Bohr radii. Positive as r -> 0 (the sign convention of the lessons). */
export function radialR(n: number, l: number, r: number): number {
  const rho = (2 * r) / n;
  const norm = Math.sqrt(((2 / n) ** 3 * factorial(n - l - 1)) / (2 * n * factorial(n + l)));
  return norm * Math.exp(-rho / 2) * rho ** l * laguerre(n - l - 1, 2 * l + 1, rho);
}

/** The radial distribution P(r) = r^2 R_nl(r)^2: probability per Bohr radius. */
export function radialP(n: number, l: number, r: number): number {
  const value = radialR(n, l, r);
  return r * r * value * value;
}

export function energyEv(n: number): number {
  return -IONIZATION_ENERGY_EV / (n * n);
}

export function radialNodeCount(n: number, l: number): number {
  return n - l - 1;
}

export function angularNodeCount(l: number): number {
  return l;
}

// ---------------------------------------------------------------------------
// Radial CDF table, inverse-CDF sampling, and quantities read off P(r)
// ---------------------------------------------------------------------------

const TABLE_STEP = 0.01;
const TAIL_PROBABILITY = 1e-7;

interface RadialTable {
  step: number;
  /** Normalised cumulative probability at r = i * step; last entry is 1. */
  cdf: Float64Array;
  /** First tabulated radius beyond which about 1e-7 of the probability remains (1.1e-7 for 1s, just under 1e-7 for the rest). */
  rEnd: number;
}

const tableCache = new Map<string, RadialTable>();

function radialTable(n: number, l: number): RadialTable {
  const key = `${n},${l}`;
  const cached = tableCache.get(key);
  if (cached) return cached;

  // 12 n^2 is past the 1e-7 tail for every n <= 3 (the density falls as e^(-2r/n)). Normalising
  // by the integral up to 12 n^2 drops about 1e-8 for 1s, which is why its tail reads 1.1e-7.
  const cells = Math.ceil((12 * n * n) / TABLE_STEP);
  const cumulative = new Float64Array(cells + 1);
  let previous = radialP(n, l, 0);
  for (let i = 1; i <= cells; i++) {
    const next = radialP(n, l, i * TABLE_STEP);
    cumulative[i] = cumulative[i - 1] + 0.5 * (previous + next) * TABLE_STEP;
    previous = next;
  }
  const total = cumulative[cells];
  let end = cells;
  for (let i = 0; i <= cells; i++) {
    if (1 - cumulative[i] / total <= TAIL_PROBABILITY) {
      end = i;
      break;
    }
  }
  const cdf = new Float64Array(end + 1);
  for (let i = 0; i <= end; i++) cdf[i] = cumulative[i] / cumulative[end];

  const table = { step: TABLE_STEP, cdf, rEnd: end * TABLE_STEP };
  tableCache.set(key, table);
  return table;
}

/** The radius below which a fraction q of the probability lies (inverse CDF, linear in each cell). */
export function radialQuantile(n: number, l: number, q: number): number {
  const { step, cdf } = radialTable(n, l);
  let lo = 0;
  let hi = cdf.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cdf[mid] <= q) lo = mid;
    else hi = mid;
  }
  const span = cdf[hi] - cdf[lo];
  const fraction = span > 0 ? (q - cdf[lo]) / span : 0;
  return (lo + Math.min(1, Math.max(0, fraction))) * step;
}

/** Radius past which about 1e-7 of the probability remains (see `RadialTable.rEnd`). */
export function radialTailRadius(n: number, l: number): number {
  return radialTable(n, l).rEnd;
}

const nodeCache = new Map<string, readonly number[]>();

/** Radii where R_nl changes sign, found on a grid and refined by bisection. */
export function radialNodePositions(n: number, l: number): readonly number[] {
  // Kept, because the cloud asks again on every frame of a turn.
  const key = `${n},${l}`;
  const cached = nodeCache.get(key);
  if (cached) return cached;
  const end = radialTable(n, l).rEnd;
  const step = 0.01;
  const nodes: number[] = [];
  let previousR = step;
  let previousValue = radialR(n, l, previousR);
  for (let r = 2 * step; r <= end; r += step) {
    const value = radialR(n, l, r);
    if (previousValue * value < 0) {
      let lo = previousR;
      let hi = r;
      const loSign = Math.sign(previousValue);
      for (let k = 0; k < 60; k++) {
        const mid = 0.5 * (lo + hi);
        if (Math.sign(radialR(n, l, mid)) === loSign) lo = mid;
        else hi = mid;
      }
      nodes.push(0.5 * (lo + hi));
    }
    previousR = r;
    previousValue = value;
  }
  nodeCache.set(key, nodes);
  return nodes;
}

/**
 * The radius of each hump of P(r), from the inside out: one more than there
 * are radial nodes. P has a single maximum between two nodes, so a
 * golden-section search on each stretch finds it.
 */
export function radialPeaks(n: number, l: number): number[] {
  const edges = [0, ...radialNodePositions(n, l), radialTable(n, l).rEnd];
  const phi = (Math.sqrt(5) - 1) / 2;
  return edges.slice(1).map((end, k) => {
    let a = edges[k];
    let b = end;
    for (let i = 0; i < 60; i++) {
      const c = b - phi * (b - a);
      const d = a + phi * (b - a);
      if (radialP(n, l, c) > radialP(n, l, d)) b = d;
      else a = c;
    }
    return 0.5 * (a + b);
  });
}

/** argmax of P(r) over the whole range: the highest hump (the outer one for 2s, 3s and 3p). */
export function mostProbableRadius(n: number, l: number): number {
  return radialPeaks(n, l).reduce((best, r) => (radialP(n, l, r) > radialP(n, l, best) ? r : best));
}

/** P(radius <= r), from the same table the sampler draws from. */
export function radialCdf(n: number, l: number, r: number): number {
  const { step, cdf } = radialTable(n, l);
  const x = Math.max(0, r / step);
  const i = Math.floor(x);
  if (i >= cdf.length - 1) return 1;
  return cdf[i] + (x - i) * (cdf[i + 1] - cdf[i]);
}

// ---------------------------------------------------------------------------
// Angular part
// ---------------------------------------------------------------------------

const SQRT_PI = Math.sqrt(Math.PI);
const Y_S = 1 / (2 * SQRT_PI);
const Y_P = Math.sqrt(3 / (4 * Math.PI));
const Y_D0 = 0.25 * Math.sqrt(5 / Math.PI);
const Y_D1 = 0.5 * Math.sqrt(15 / Math.PI);
const Y_D2 = 0.25 * Math.sqrt(15 / Math.PI);

/** Real spherical harmonic at the unit vector (x, y, z); the z axis is the polar axis. */
export function realHarmonic(kind: AngularKind, x: number, y: number, z: number): number {
  switch (kind) {
    case "s":
      return Y_S;
    case "px":
      return Y_P * x;
    case "py":
      return Y_P * y;
    case "pz":
      return Y_P * z;
    case "dz2":
      return Y_D0 * (3 * z * z - 1);
    case "dxz":
      return Y_D1 * x * z;
    case "dyz":
      return Y_D1 * y * z;
    case "dxy":
      return Y_D1 * x * y;
    case "dx2y2":
      return Y_D2 * (x * x - y * y);
  }
}

const boundCache = new Map<AngularKind, number>();

/** max of Y^2 over the sphere, found on a 401 x 720 grid and padded by 1%. */
function angularBound(kind: AngularKind): number {
  const cached = boundCache.get(kind);
  if (cached !== undefined) return cached;
  let max = 0;
  for (let i = 0; i <= 400; i++) {
    const z = -1 + (2 * i) / 400;
    const s = Math.sqrt(Math.max(0, 1 - z * z));
    for (let j = 0; j < 720; j++) {
      const phi = (2 * Math.PI * j) / 720;
      const y = realHarmonic(kind, s * Math.cos(phi), s * Math.sin(phi), z);
      max = Math.max(max, y * y);
    }
  }
  const bound = max * 1.01;
  boundCache.set(kind, bound);
  return bound;
}

// ---------------------------------------------------------------------------
// Sampling
// ---------------------------------------------------------------------------

export interface OrbitalSample {
  count: number;
  /** x, y, z per point, in Bohr radii. */
  positions: Float32Array;
  /** +1 where psi >= 0, -1 where psi < 0. */
  signs: Int8Array;
}

export const DEFAULT_SEED = 20240611;

/**
 * Draws `count` electron positions from |psi_nlm|^2: r by inverse CDF of
 * r^2 R^2, direction by rejection sampling against Y^2. Points are generated
 * one after another from a single stream, so a sample of N is the first N
 * points of any larger sample with the same seed.
 */
export function sampleOrbital(orb: Orbital, count: number, seed: number = DEFAULT_SEED): OrbitalSample {
  return orbitalSampler(orb, seed)(count);
}

/** `sampleOrbital` for a count that changes: points already drawn are kept, and only new ones are drawn. */
export function orbitalSampler(orb: Orbital, seed: number = DEFAULT_SEED): (count: number) => OrbitalSample {
  const { n, l, kind } = orb;
  const table = radialTable(n, l);
  const bound = angularBound(kind);
  const random = mulberry32(seed);
  let positions = new Float32Array(0);
  let signs = new Int8Array(0);
  let drawn = 0;

  const draw = (i: number) => {
    const u = random();
    let lo = 0;
    let hi = table.cdf.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (table.cdf[mid] <= u) lo = mid;
      else hi = mid;
    }
    const span = table.cdf[hi] - table.cdf[lo];
    const r = (lo + (span > 0 ? (u - table.cdf[lo]) / span : 0)) * table.step;

    let x: number;
    let y: number;
    let z: number;
    let angular: number;
    do {
      z = 2 * random() - 1;
      const phi = 2 * Math.PI * random();
      const s = Math.sqrt(Math.max(0, 1 - z * z));
      x = s * Math.cos(phi);
      y = s * Math.sin(phi);
      angular = realHarmonic(kind, x, y, z);
    } while (random() * bound > angular * angular);

    positions[3 * i] = r * x;
    positions[3 * i + 1] = r * y;
    positions[3 * i + 2] = r * z;
    signs[i] = radialR(n, l, r) * angular < 0 ? -1 : 1;
  };

  return (count) => {
    if (count > signs.length) {
      const [oldPositions, oldSigns] = [positions, signs];
      positions = new Float32Array(3 * count);
      signs = new Int8Array(count);
      positions.set(oldPositions);
      signs.set(oldSigns);
    }
    for (; drawn < count; drawn++) draw(drawn);
    return { count, positions: positions.subarray(0, 3 * count), signs: signs.subarray(0, count) };
  };
}

/** The sign of psi_nlm at a point other than the nucleus: -1 where psi < 0, else +1. */
export function psiSign({ n, l, kind }: Orbital, x: number, y: number, z: number): 1 | -1 {
  const r = Math.hypot(x, y, z);
  return radialR(n, l, r) * realHarmonic(kind, x / r, y / r, z / r) < 0 ? -1 : 1;
}
