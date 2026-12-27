import { smoothedBarrier } from "@/components/simulators/wavefunction-explorer/presets";
import { createGrid, Wavefunction1D, type Grid1D } from "@/lib/quantum/wavefunction";
import { SplitOperatorEvolver, probabilityLeftAndRightOf } from "@/lib/quantum/timeEvolution";

/**
 * The lesson's opening run: a Gaussian packet hitting a barrier taller than
 * its energy (hbar = m = 1), with the split-operator engine the Wavefunction
 * Explorer uses.
 *
 * The packet is wide so that its spread of energies is small. About 23% gets
 * through, and less than 5% of that comes from energies above the barrier. A
 * narrow packet (width 1.2) sent 72% of its transmission over the top, which
 * is not tunneling. Past t = 12 the reflected part wraps round the periodic
 * grid. The end of the run is at t = 11.7.
 */

export const GRID_N = 256;
export const GRID_DX = 0.2;
export const PACKET_CENTER = -13;
export const PACKET_WIDTH = 3;
export const PACKET_MOMENTUM = 2.2;
export const BARRIER_HALF_WIDTH = 0.5;
export const BARRIER_HEIGHT = 3.2;
export const DT = 0.01;
export const STEPS_PER_FRAME = 13;
export const TOTAL_FRAMES = 90;

/** Kinetic energy of the incident packet, E = p^2/2 (hbar = m = 1). */
export const PACKET_ENERGY = (PACKET_MOMENTUM * PACKET_MOMENTUM) / 2;

/** kappa = sqrt(2*m*(V0-E))/hbar = sqrt(2*(V0-E)) in these natural units — the barrier is genuinely classically forbidden iff this is real, i.e. V0 > E. */
export const KAPPA = Math.sqrt(2 * Math.max(0, BARRIER_HEIGHT - PACKET_ENERGY));

export type TunnelingFrame = {
  /** |psi(x)|^2 at every grid point. */
  density: readonly number[];
  /** Probability to the left of the barrier's center, x = 0 (incident + reflected side). */
  reflectedFraction: number;
  /** Probability to the right of the barrier's center (transmitted side). */
  transmittedFraction: number;
};

export type TunnelingTrajectory = {
  grid: Grid1D;
  potential: readonly number[];
  frames: readonly TunnelingFrame[];
  /** Max density across every frame, for a stable (non-jittery) y-axis scale. */
  maxDensity: number;
  barrierLeftEdge: number;
  barrierRightEdge: number;
  kappa: number;
  energy: number;
  barrierHeight: number;
};

/**
 * Precomputes the whole trajectory up front (not frame-by-frame during
 * animation): `TOTAL_FRAMES + 1` snapshots, ~90ms of computation on a
 * typical machine for this grid size (measured during development), a small
 * one-time cost. Playback then just walks an index
 * into a plain array — no per-frame FFT work while a reader is watching.
 */
export function buildTunnelingTrajectory(): TunnelingTrajectory {
  const grid = createGrid(GRID_N, GRID_DX);
  const potential = smoothedBarrier(grid, BARRIER_HEIGHT, BARRIER_HALF_WIDTH);
  const evolver = new SplitOperatorEvolver(grid, potential, DT, 1);

  let psi = Wavefunction1D.gaussianPacket(grid, {
    center: PACKET_CENTER,
    width: PACKET_WIDTH,
    momentum: PACKET_MOMENTUM,
  });

  const frames: TunnelingFrame[] = [];
  let maxDensity = 0;

  for (let i = 0; i <= TOTAL_FRAMES; i++) {
    const density = psi.probabilityDensity();
    const { left, right } = probabilityLeftAndRightOf(psi, 0);
    frames.push({ density, reflectedFraction: left, transmittedFraction: right });
    maxDensity = Math.max(maxDensity, ...density);
    if (i < TOTAL_FRAMES) {
      psi = evolver.stepMultiple(psi, STEPS_PER_FRAME);
    }
  }

  return {
    grid,
    potential,
    frames,
    maxDensity,
    barrierLeftEdge: -BARRIER_HALF_WIDTH,
    barrierRightEdge: BARRIER_HALF_WIDTH,
    kappa: KAPPA,
    energy: PACKET_ENERGY,
    barrierHeight: BARRIER_HEIGHT,
  };
}
