/**
 * The four channels, as Kraus operators, and what the simulator reads off them.
 * `p` is the chance per step for every channel.
 */
import { blochStateFromAngles, densityMatrixToBlochVector } from "@/lib/quantum/bloch";
import { pureStateDensityMatrix } from "@/lib/quantum/densityMatrix";
import { IDENTITY, PAULI_X, PAULI_Y, PAULI_Z } from "@/lib/quantum/gates";
import type { Matrix } from "@/lib/quantum/matrix";
import { amplitudeDampingChannel, applyKrausChannel, dephasingChannel } from "@/lib/quantum/openSystems";
import { Complex } from "@/lib/quantum/complex";
import type { Vec3 } from "@/components/figure/blochGeometry";

/* The ids are what shared links carry, so the phase flip keeps the name
   "dephasing" that older links use. */
export const CHANNELS = [
  { id: "bit-flip", label: "Bit flip" },
  { id: "dephasing", label: "Phase flip" },
  { id: "depolarizing", label: "Depolarizing" },
  { id: "amplitude-damping", label: "Amplitude damping" },
] as const;

export type ChannelId = (typeof CHANNELS)[number]["id"];

export const MAX_STEPS = 40;

/** A chance per step as it is printed: two decimals, three if it needs them. */
export const chance = (p: number) => p.toFixed(Math.abs(p * 100 - Math.round(p * 100)) < 1e-9 ? 2 : 3);

const times = (matrix: Matrix, weight: number) => matrix.scale(new Complex(Math.sqrt(weight)));

export function krausOf(channel: ChannelId, p: number): Matrix[] {
  switch (channel) {
    case "bit-flip":
      return [times(IDENTITY, 1 - p), times(PAULI_X, p)];
    // A Z flip with chance p is the dephasing channel with lambda = 2p.
    case "dephasing":
      return dephasingChannel(2 * p);
    // rho -> (1 - p) rho + p I/2
    case "depolarizing":
      return [times(IDENTITY, 1 - (3 * p) / 4), ...[PAULI_X, PAULI_Y, PAULI_Z].map((pauli) => times(pauli, p / 4))];
    case "amplitude-damping":
      return amplitudeDampingChannel(p);
  }
}

/** The Bloch vector after 0, 1, ... MAX_STEPS uses of the channel. Angles in radians. */
export function pathOf(channel: ChannelId, p: number, theta: number, phi: number): Vec3[] {
  const kraus = krausOf(channel, p);
  let rho = pureStateDensityMatrix(blochStateFromAngles({ theta, phi }));
  return Array.from({ length: MAX_STEPS + 1 }, (_, step) => {
    if (step > 0) rho = applyKrausChannel(rho, kraus);
    const { x, y, z } = densityMatrixToBlochVector(rho);
    return [x, y, z];
  });
}

/** Where a state ends up after endlessly many steps. */
export function limitOf(channel: ChannelId, [x, , z]: Vec3): Vec3 {
  switch (channel) {
    case "bit-flip":
      return [x, 0, 0];
    case "dephasing":
      return [0, 0, z];
    case "depolarizing":
      return [0, 0, 0];
    case "amplitude-damping":
      return [0, 0, 1];
  }
}

export const distance = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

export const purityOf = ([x, y, z]: Vec3) => (1 + x * x + y * y + z * z) / 2;

/** Purity as it is printed: 1.000 only for a pure state. */
export function purityText(purity: number) {
  const text = purity.toFixed(3);
  return text === "1.000" && purity < 1 - 1e-9 ? "over 0.999" : text;
}

/** Steps for a distance that keeps `factor` of itself each step to fall by e. */
const efold = (factor: number) => (factor <= 1e-12 ? 0 : -1 / Math.log(factor));

/**
 * T1 is the e-folding time of z toward its final value, T2 that of the x, y
 * part. Infinity: it never moves. A bit flip leaves x alone and shrinks y, so
 * it has no single T2.
 */
export function timesOf(channel: ChannelId, p: number): { t1: number; t2?: number } {
  switch (channel) {
    case "bit-flip":
      return { t1: efold(1 - 2 * p) };
    case "dephasing":
      return { t1: Infinity, t2: efold(1 - 2 * p) };
    case "depolarizing":
      return { t1: efold(1 - p), t2: efold(1 - p) };
    case "amplitude-damping":
      return { t1: efold(1 - p), t2: efold(Math.sqrt(1 - p)) };
  }
}
