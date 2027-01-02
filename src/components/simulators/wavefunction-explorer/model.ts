/**
 * The four setups of the Wavefunction simulator, how each one evolves, and
 * what is measured from the state. No React, so the numbers on screen can be
 * tested in node. Natural units, hbar = m = 1.
 */
import { Complex } from "@/lib/quantum/complex";
import {
  harmonicOscillatorEigenstate,
  harmonicOscillatorEnergyLevel,
  harmonicOscillatorPotential,
  infiniteSquareWellEigenstate,
  infiniteSquareWellEnergyLevel,
} from "@/lib/quantum/potentials";
import { SplitOperatorEvolver } from "@/lib/quantum/timeEvolution";
import { createGrid, Wavefunction1D } from "@/lib/quantum/wavefunction";
import { BARRIER_PACKET, getPreset, smoothedBarrier } from "./presets";

export type Kind = "free-gaussian" | "infinite-well" | "harmonic-coherent" | "harmonic-level" | "tunneling";
export type View = "density" | "real-imaginary" | "momentum";
export type Params = Record<string, number>;
export type State = { kind: Kind; params: Params };

/** A parameter's range and default. `whole` values are rounded. */
export type Spec = { min: number; max: number; step: number; value: number; whole?: boolean };

const momentum = { min: -6, max: 6, step: 0.2, value: 2 };
const omega = { min: 0.5, max: 3, step: 0.1, value: 1 };

/* Listed in the order a copied link writes them. */
export const SPECS = {
  "free-gaussian": {
    momentum,
    width: { min: 0.5, max: 4, step: 0.1, value: 1.5 },
    center: { min: -20, max: 0, step: 0.5, value: -15 },
  },
  "infinite-well": {
    n: { min: 1, max: 4, step: 1, value: 1, whole: true },
    m: { min: 1, max: 4, step: 1, value: 2, whole: true },
    share: { min: 0, max: 100, step: 1, value: 50, whole: true },
    halfWidth: { min: 2, max: 7, step: 0.5, value: 5 },
  },
  "harmonic-coherent": {
    x0: { min: -4, max: 4, step: 0.25, value: -3 },
    omega,
  },
  "harmonic-level": {
    n: { min: 0, max: 3, step: 1, value: 0, whole: true },
    omega,
  },
  tunneling: {
    momentum: { ...momentum, min: 1 },
    barrierHeight: { min: 0.5, max: 8, step: 0.25, value: 3 },
    barrierHalfWidth: { min: 0.25, max: 3, step: 0.25, value: 0.5 },
  },
} satisfies Record<Kind, Record<string, Spec>>;

/* The names lessons and older links use for where to start. */
const STARTS = {
  "free-gaussian": ["free-gaussian", {}],
  tunneling: ["tunneling", {}],
  "infinite-well": ["infinite-well", {}],
  "infinite-well-ground": ["infinite-well", { share: 0 }],
  "infinite-well-excited": ["infinite-well", { share: 0, n: 3 }],
  superposition: ["infinite-well", {}],
  "harmonic-coherent": ["harmonic-coherent", {}],
  "harmonic-superposition": ["harmonic-coherent", {}],
  "harmonic-level": ["harmonic-level", {}],
  "harmonic-ground": ["harmonic-level", {}],
  "harmonic-excited": ["harmonic-level", { n: 1 }],
} satisfies Record<string, [Kind, Params]>;

export type StartId = keyof typeof STARTS;

export function startState(id: StartId): State {
  const [kind, over] = STARTS[id];
  const params = Object.fromEntries(Object.entries<Spec>(SPECS[kind]).map(([key, spec]) => [key, spec.value]));
  return { kind, params: { ...params, ...over } };
}

/** `?wave_preset=&wave_params=&wave_mode=`. Null when the preset is missing or unknown. */
export function parseLink(query: { get(key: string): string | null }): (State & { view: View }) | null {
  const id = query.get("wave_preset");
  if (id === null || !Object.hasOwn(STARTS, id)) return null;
  const state = startState(id as StartId);

  let given: Record<string, unknown> = {};
  try {
    given = Object(JSON.parse(query.get("wave_params") ?? "{}"));
  } catch {
    // A mangled link still opens the setup it names.
  }
  // Older links called the second level of the well "n2".
  if (given.n2 !== undefined) given = { ...given, m: given.n2 };
  for (const [key, spec] of Object.entries<Spec>(SPECS[state.kind])) {
    const raw = given[key];
    if (typeof raw !== "number" || !Number.isFinite(raw)) continue;
    const value = Math.min(spec.max, Math.max(spec.min, raw));
    state.params[key] = spec.whole ? Math.round(value) : value;
  }

  const mode = query.get("wave_mode");
  return { ...state, view: mode === "real-imaginary" || mode === "momentum" ? mode : "density" };
}

export type Run = {
  grid: Wavefunction1D["grid"];
  /** Index of the last frame. Frame 0 is t = 0. */
  last: number;
  frameTime: number;
  psi: (frame: number) => Wavefunction1D;
  /** The average energy of a state of this run. */
  energy: (psi: Wavefunction1D) => number;
  /** The classical particle at time t, and the energy it has. */
  ball: (t: number) => { x: number; v: number };
  ballEnergy: number;
  /** Top of the energy axis. */
  top: number;
  /** A density the probability curve is scaled by. */
  peak: number;
  /** Half-width of the momentum axis. */
  kMax: number;
};

/**
 * Frames of a split-operator run, computed once as they are first asked for
 * and kept, so the time slider can go back.
 */
function stepped(psi0: Wavefunction1D, potential: readonly number[], dt: number, stepsPerFrame: number) {
  const { grid } = psi0;
  const evolver = new SplitOperatorEvolver(grid, potential, dt);
  const pack = ({ amplitudes }: Wavefunction1D) => {
    const out = new Float32Array(2 * grid.n);
    for (let i = 0; i < grid.n; i++) {
      out[2 * i] = amplitudes[i].re;
      out[2 * i + 1] = amplitudes[i].im;
    }
    return out;
  };
  const frames = [pack(psi0)];
  let newest = psi0;
  return (frame: number) => {
    if (frame === 0) return psi0;
    while (frames.length <= frame) {
      newest = evolver.stepMultiple(newest, stepsPerFrame);
      frames.push(pack(newest));
    }
    const kept = frames[frame];
    return new Wavefunction1D(
      grid,
      grid.x.map((_, i) => new Complex(kept[2 * i], kept[2 * i + 1]))
    );
  };
}

const highest = (values: readonly number[]) => values.reduce((a, b) => Math.max(a, b), 0);

/** Half-width of the free packet's position axis. */
export const FREE_HALF = 40;

function freeRun({ momentum: p, width, center }: Params): Run {
  const grid = createGrid(2048, 0.125);
  const psi0 = Wavefunction1D.gaussianPacket(grid, { center, width, momentum: p });
  const still = grid.x.map(() => 0);
  // Stop before two spreads from the middle of the packet leave the picture.
  const reach = (t: number) => Math.abs(center + p * t) + 2 * Math.hypot(width, t / (2 * width));
  let duration = 20;
  while (duration > 1 && reach(duration) > FREE_HALF) duration -= 0.1;
  const frames = 200;
  const frameTime = duration / frames;
  const energy = (p * p) / 2 + 1 / (8 * width * width);
  return {
    grid,
    last: frames,
    frameTime,
    // With no potential one split-operator step of any length is exact.
    psi: (frame) => (frame === 0 ? psi0 : new SplitOperatorEvolver(grid, still, frame * frameTime).step(psi0)),
    energy: () => energy,
    ball: (t) => ({ x: center + p * t, v: p }),
    ballEnergy: (p * p) / 2,
    // Room above the energy line for the momentum arrow.
    top: Math.max(8.4, 1.35 * energy),
    peak: 1 / (Math.sqrt(2 * Math.PI) * width),
    kMax: 10,
  };
}

/**
 * How long a barrier run lasts: until less than 0.03% of the probability is
 * still inside, when the split has stopped changing, or until what has left the
 * barrier is on average 26 from the middle, about to leave the picture, which
 * ends at 32. A wide barrier can let the rest out for much longer than that. At
 * most 60 time units (less for a fast packet, which would otherwise come round
 * the grid). Found on a coarse grid, which is enough for a time.
 */
function collisionTime({ momentum: p, barrierHeight, barrierHalfWidth: w }: Params) {
  // Never so short that the two parts have not moved apart, to about 16 each side.
  const floor = Math.min(20, (16 - BARRIER_PACKET.center) / p);
  const cap = Math.min(60, 130 / p);
  const grid = createGrid(1024, 0.2);
  const evolver = new SplitOperatorEvolver(grid, smoothedBarrier(grid, barrierHeight, w), 0.1);
  let psi = Wavefunction1D.gaussianPacket(grid, { ...BARRIER_PACKET, momentum: p });
  for (let tick = 1; tick < 2 * cap; tick++) {
    psi = evolver.stepMultiple(psi, 5);
    if (tick / 2 < floor) continue;
    let inside = 0;
    let outside = 0;
    let distance = 0;
    for (let i = 0; i < grid.n; i++) {
      const share = psi.amplitudes[i].magnitudeSquared() * grid.dx;
      const far = Math.abs(grid.x[i]);
      if (far <= w) inside += share;
      else {
        outside += share;
        distance += far * share;
      }
    }
    // With most of the wave still inside, what has left says little about the picture.
    // A barrier that is all but empty gets a little longer, to finish.
    const edge = inside > 1e-3 && inside < 3e-3 ? 34 : 26;
    if (inside < 3e-4 || (outside > 0.5 && distance / outside > edge)) return tick / 2;
  }
  return cap;
}

function barrierRun(params: Params): Run {
  const { momentum: p, barrierHeight: height, barrierHalfWidth: w } = params;
  const duration = collisionTime(params);
  // Room for the fastest part of the packet, bounced back or gone through, so
  // nothing comes round the grid.
  const reach = (p + 0.75) * duration + BARRIER_PACKET.center + 3 * BARRIER_PACKET.width;
  const points = Math.max(1024, 2 ** Math.ceil(Math.log2(reach / 0.046)));
  const setup = getPreset("tunneling").build(params, points);
  const start = BARRIER_PACKET.center;
  // A long run plays in longer frames, about 500 of them at most.
  const stepsPerFrame = Math.max(setup.stepsPerFrame, Math.ceil(duration / 500 / setup.dt));
  const frameTime = setup.dt * stepsPerFrame;
  // Energy is conserved, so the average at t = 0 is the average throughout.
  const energy = setup.psi0.expectationEnergy(setup.potential);

  const classical = (p * p) / 2;
  const over = classical > height;
  // With just enough energy the ball ends at rest at the step.
  const stops = classical === height;
  const inside = over ? Math.sqrt(2 * (classical - height)) : 0;
  const arrive = (-w - start) / p;
  const leave = arrive + (over ? (2 * w) / inside : 0);
  const ball = (t: number) => {
    if (t < arrive) return { x: start + p * t, v: p };
    if (stops) return { x: -w, v: 0 };
    if (!over) return { x: -w - p * (t - arrive), v: -p };
    if (t < leave) return { x: -w + inside * (t - arrive), v: inside };
    return { x: w + p * (t - leave), v: p };
  };

  return {
    grid: setup.grid,
    last: Math.round(duration / frameTime),
    frameTime,
    psi: stepped(setup.psi0, setup.potential, setup.dt, stepsPerFrame),
    energy: () => energy,
    ball,
    ballEnergy: classical,
    // Room above the tallest barrier for the momentum arrow.
    top: Math.max(10, 1.35 * energy),
    peak: highest(setup.psi0.probabilityDensity()),
    kMax: 10,
  };
}

/** The two levels in the well and the weight of the second. */
export function wellLevels({ n, m, share, halfWidth }: Params) {
  const width = 2 * halfWidth;
  // One level mixed with itself is just that level.
  const weight = n === m ? 0 : share / 100;
  const first = infiniteSquareWellEnergyLevel(n, width);
  const second = infiniteSquareWellEnergyLevel(m, width);
  /** The single level on show, or null for a mix. */
  const only = weight === 0 ? n : weight === 1 ? m : null;
  return { weight, first, second, only, energy: (1 - weight) * first + weight * second };
}

/* The well is solved exactly: each level only turns its phase. */
function wellRun(params: Params): Run {
  const { n, m, halfWidth } = params;
  const { weight, first, second, only, energy } = wellLevels(params);
  // A spacing that puts both walls on grid points keeps the levels orthogonal.
  const grid = createGrid(2048, halfWidth / 256);
  const a = infiniteSquareWellEigenstate(grid, n, halfWidth).amplitudes;
  const b = infiniteSquareWellEigenstate(grid, m, halfWidth).amplitudes;
  const c1 = Math.sqrt(1 - weight);
  const c2 = Math.sqrt(weight);
  const psi = (t: number) => {
    const u = Complex.fromPolar(c1, -first * t);
    const v = Complex.fromPolar(c2, -second * t);
    return new Wavefunction1D(
      grid,
      a.map((value, i) => u.mul(value).add(v.mul(b[i])))
    );
  };
  // One full turn of the phase, or one full slosh of a mix.
  const period = (2 * Math.PI) / (only === null ? Math.abs(second - first) : energy);
  const frameTime = period / 240;
  const speed = Math.sqrt(2 * energy);
  return {
    grid,
    last: 240,
    frameTime,
    psi: (frame) => psi(frame * frameTime),
    energy: () => energy,
    ball: (t) => {
      // From the middle, to the right, turning round at each wall.
      const travelled = (speed * t + halfWidth) % (4 * halfWidth);
      const out = travelled < 2 * halfWidth;
      return { x: out ? travelled - halfWidth : 3 * halfWidth - travelled, v: out ? speed : -speed };
    },
    ballEnergy: energy,
    top: 1.2 * infiniteSquareWellEnergyLevel(4, 2 * halfWidth),
    peak: highest(a.map((value, i) => (c1 * Math.abs(value.re) + c2 * Math.abs(b[i].re)) ** 2)),
    kMax: Math.ceil(((Math.max(n, m) + 4) * Math.PI) / (2 * halfWidth)),
  };
}

function oscillatorRun({ kind, params }: State): Run {
  const { omega: w, x0 = 0, n = 0 } = params;
  const grid = createGrid(512, 0.05);
  const potential = harmonicOscillatorPotential(grid, w);
  const coherent = kind === "harmonic-coherent";
  const psi0 = coherent
    ? Wavefunction1D.gaussianPacket(grid, { center: x0, width: 1 / Math.sqrt(2 * w), momentum: 0 })
    : harmonicOscillatorEigenstate(grid, n, w);
  const level = harmonicOscillatorEnergyLevel(n, w);
  const average = coherent ? harmonicOscillatorEnergyLevel(0, w) + (w * w * x0 * x0) / 2 : level;
  const ballEnergy = coherent ? (w * w * x0 * x0) / 2 : level;
  // Where the classical ball is at t = 0: the starting point, or the left turning point.
  const swing = coherent ? x0 : -Math.sqrt(2 * level) / w;
  const frameTime = 0.04;
  return {
    grid,
    // Two periods.
    last: Math.round((4 * Math.PI) / w / frameTime),
    frameTime,
    psi: stepped(psi0, potential, 0.005, 8),
    energy: (psi) => psi.expectationEnergy(potential),
    ball: (t) => ({ x: swing * Math.cos(w * t), v: -swing * w * Math.sin(w * t) }),
    ballEnergy,
    top: coherent ? Math.max(3.5 * w, 1.35 * average) : 4.2 * w,
    peak: highest(psi0.probabilityDensity()),
    kMax: Math.ceil(coherent ? w * Math.abs(x0) + 3 * Math.sqrt(w) : Math.sqrt(2 * level) + 2.5 * Math.sqrt(w)),
  };
}

export function makeRun(state: State): Run {
  if (state.kind === "free-gaussian") return freeRun(state.params);
  if (state.kind === "tunneling") return barrierRun(state.params);
  if (state.kind === "infinite-well") return wellRun(state.params);
  return oscillatorRun(state);
}

/**
 * Totals and averages of the position density. `near` and `far` are the chances
 * of being before and beyond a barrier that runs from -halfWidth to halfWidth.
 */
export function measure(psi: Wavefunction1D, halfWidth = 0) {
  const { x, dx } = psi.grid;
  const density = psi.probabilityDensity();
  const beyond = (at: number) => Math.min(1, Math.max(0, (at - halfWidth) / dx + 0.5));
  let total = 0;
  let first = 0;
  let second = 0;
  let near = 0;
  let far = 0;
  for (let i = 0; i < density.length; i++) {
    const p = density[i] * dx;
    total += p;
    first += x[i] * p;
    second += x[i] * x[i] * p;
    // An edge on a grid point splits that point's share in two.
    near += p * beyond(-x[i]);
    far += p * beyond(x[i]);
  }
  const mean = first / total;
  return { density, total, mean, spread: Math.sqrt(Math.max(0, second / total - mean * mean)), near, far };
}

/* Kept, because every frame of a run asks for the same long grid. */
let longGrid: Wavefunction1D["grid"] | undefined;

/* Zeros around a state on a short grid, which samples its momenta more finely. */
function padded(psi: Wavefunction1D, n = 8192) {
  if (longGrid?.dx !== psi.grid.dx) longGrid = createGrid(n, psi.grid.dx);
  const before = (n - psi.grid.n) / 2;
  return new Wavefunction1D(
    longGrid,
    // The bounds are checked here because reading outside an array is slow.
    longGrid.x.map((_, i) => (i >= before && i < before + psi.grid.n ? psi.amplitudes[i - before] : Complex.ZERO))
  );
}

/**
 * The same state sorted by momentum: [k, |phi(k)|^2] in order of k. `smooth`
 * takes enough points to draw as a curve.
 */
export function momentumSpectrum(psi: Wavefunction1D, smooth = false) {
  const { k, amplitudes } = (smooth && psi.grid.length < 100 ? padded(psi) : psi).toMomentumSpace();
  const n = k.length;
  const dk = k[1] - k[0];
  const points: [number, number][] = [];
  let total = 0;
  let first = 0;
  let second = 0;
  for (let j = 0; j < n; j++) {
    const i = (j + n / 2) % n;
    const density = amplitudes[i].magnitudeSquared();
    points.push([k[i], density]);
    total += density * dk;
    first += k[i] * density * dk;
    second += k[i] * k[i] * density * dk;
  }
  const mean = first / total;
  return { points, total, mean, spread: Math.sqrt(Math.max(0, second / total - mean * mean)) };
}
