import { Complex } from "@/lib/quantum/complex";
import { ifft, momentumGrid } from "@/lib/quantum/fourier";
import { infiniteSquareWellPotential, infiniteSquareWellEigenstate } from "@/lib/quantum/potentials";
import { createGrid, Wavefunction1D, type Grid1D } from "@/lib/quantum/wavefunction";

export type PresetId = "infinite-well-ground" | "infinite-well-excited" | "tunneling";

/** One slider of a preset. */
export type ParamSpec = { key: string; min: number; max: number; default: number };

export type PresetSetup = {
  grid: Grid1D;
  potential: number[];
  psi0: Wavefunction1D;
  dt: number;
  stepsPerFrame: number;
  /** For the tunneling preset: the x value separating "reflected" from "transmitted" probability. */
  boundary?: number;
};

export type PresetDefinition = {
  id: PresetId;
  params: ParamSpec[];
  /** `points` sizes the barrier's grid, for a run that goes on longer. */
  build: (params: Record<string, number>, points?: number) => PresetSetup;
};

/**
 * The finite wall of the two well setups below. The simulator now solves its
 * well exactly; these stay because a problem and its oracle quote the wall
 * height and time step.
 */
const INFINITE_WELL_WALL_HEIGHT = 200;

export function defaultParamValues(preset: PresetDefinition): Record<string, number> {
  return Object.fromEntries(preset.params.map((p) => [p.key, p.default]));
}

const INFINITE_WELL_GROUND: PresetDefinition = {
  id: "infinite-well-ground",
  params: [{ key: "halfWidth", min: 2, max: 7, default: 5 }],
  build: (p) => {
    const grid = createGrid(512, 0.03);
    const potential = infiniteSquareWellPotential(grid, p.halfWidth, INFINITE_WELL_WALL_HEIGHT);
    const psi0 = infiniteSquareWellEigenstate(grid, 1, p.halfWidth);
    return { grid, potential, psi0, dt: 0.0002, stepsPerFrame: 100 };
  },
};

const INFINITE_WELL_EXCITED: PresetDefinition = {
  id: "infinite-well-excited",
  params: [
    { key: "halfWidth", min: 2, max: 7, default: 5 },
    { key: "n", min: 1, max: 4, default: 3 },
  ],
  build: (p) => {
    const grid = createGrid(512, 0.03);
    const potential = infiniteSquareWellPotential(grid, p.halfWidth, INFINITE_WELL_WALL_HEIGHT);
    const psi0 = infiniteSquareWellEigenstate(grid, Math.round(p.n), p.halfWidth);
    return { grid, potential, psi0, dt: 0.0002, stepsPerFrame: 100 };
  },
};

const TUNNELING: PresetDefinition = {
  id: "tunneling",
  params: [
    // Momentum 2 and height 3 put the packet's kinetic energy, p^2/2 = 2, below
    // the barrier. With the wide packet, under 1% of what gets through has more
    // energy than the barrier, so the rest has tunneled. The thin barrier lets
    // enough through to be seen on a phone.
    { key: "momentum", min: 1, max: 6, default: 2 },
    { key: "barrierHeight", min: 0.5, max: 8, default: 3 },
    { key: "barrierHalfWidth", min: 0.25, max: 3, default: 0.5 },
  ],
  build: (p, points = 1024) => {
    const grid = createGrid(points, 0.1);
    const potential = smoothedBarrier(grid, p.barrierHeight, p.barrierHalfWidth);
    // Five spreads from the barrier at the start, so they barely touch.
    const psi0 = Wavefunction1D.gaussianPacket(grid, { ...BARRIER_PACKET, momentum: p.momentum });
    return { grid, potential, psi0, dt: 0.01, stepsPerFrame: 4, boundary: 0 };
  },
};

export const BARRIER_PACKET = { center: -15, width: 3 };

/**
 * A square barrier as the grid can hold it: the Fourier series of the step, cut
 * off at the grid's highest momentum. Sampling the step point by point instead
 * puts what gets through off by up to a whole point.
 */
export function smoothedBarrier(grid: Grid1D, height: number, halfWidth: number): number[] {
  const { k } = momentumGrid(grid.n, grid.dx);
  const coefficients = k.map((q, m) => {
    const size = q === 0 ? 2 * halfWidth : (2 * Math.sin(q * halfWidth)) / q;
    // (-1)^m because the grid starts half a length left of zero.
    return new Complex(((m % 2 === 0 ? 1 : -1) * height * size) / grid.dx);
  });
  return ifft(coefficients).map((v) => v.re);
}

const PRESETS: PresetDefinition[] = [INFINITE_WELL_GROUND, INFINITE_WELL_EXCITED, TUNNELING];

export function getPreset(id: PresetId): PresetDefinition {
  const preset = PRESETS.find((p) => p.id === id);
  if (!preset) throw new Error(`Unknown preset id: ${id}`);
  return preset;
}
