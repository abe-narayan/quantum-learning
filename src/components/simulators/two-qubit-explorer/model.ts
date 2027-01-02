import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";

/* Amplitudes are in the order 00, 01, 10, 11, with qubit 0 written first. */

export type SetupId = "product" | "bell" | "partly";

const real = (probabilities: number[]) => new StateVector(probabilities.map((p) => new Complex(Math.sqrt(p))));

export const SETUPS: Record<SetupId, StateVector> = {
  // Qubit 0 reads 1 a quarter of the time, qubit 1 reads 1 three fifths of the time.
  product: real([0.3, 0.45, 0.1, 0.15]),
  bell: real([0.5, 0, 0, 0.5]),
  partly: real([0.45, 0.15, 0.08, 0.32]),
};

const ZERO = 1e-9;
/* A shared link keeps six decimals, so a product state comes back a little off. */
const SEPARABLE_TOLERANCE = 1e-5;

export function concurrence({ amplitudes: [a, b, c, d] }: StateVector) {
  return 2 * a.mul(d).sub(b.mul(c)).magnitude();
}

export const isEntangled = (psi: StateVector) => concurrence(psi) > SEPARABLE_TOLERANCE;

/** Two decimals, with 0.00 only for a product state and 1.00 only for a maximally entangled one. */
export function concurrenceText(psi: StateVector) {
  const c = concurrence(psi);
  if (!isEntangled(psi)) return "0.00";
  if (c < 0.005) return "<0.01";
  return c >= 0.995 && c < 1 - ZERO ? ">0.99" : c.toFixed(2);
}

/** The chance that a qubit reads 1. */
export function chanceOfOne(psi: StateVector, qubit: 0 | 1) {
  const p = psi.probabilities();
  return qubit === 0 ? p[2] + p[3] : p[1] + p[3];
}

/** The chance that qubit 1 reads 1 among the runs where qubit 0 reads `row`, or null if it never does. */
export function chanceGivenRow(psi: StateVector, row: 0 | 1) {
  const p = psi.probabilities();
  const total = p[2 * row] + p[2 * row + 1];
  return total < ZERO ? null : p[2 * row + 1] / total;
}

export function percent(p: number) {
  if (p < ZERO) return "0%";
  if (p > 1 - ZERO) return "100%";
  const whole = Math.round(p * 100);
  return whole === 0 ? "<1%" : whole === 100 ? ">99%" : `${whole}%`;
}

export type Measured = {
  qubit: 0 | 1;
  outcome: 0 | 1;
  /** The other qubit's chance of reading 1 before the measurement. */
  before: number;
};

/**
 * The bars under the table, top to bottom. The first is always qubit 1 in the
 * state on screen, which carries the handle. After a measurement, the chance
 * for someone who has heard the result stands above the chance for someone who
 * has not, which the measurement leaves where it was. `one` is null for runs
 * that never happen.
 */
export function chanceBars(psi: StateVector, measured?: Measured): { label: string; one: number | null }[] {
  if (!measured) {
    return [
      { label: "Qubit 1, all runs", one: chanceOfOne(psi, 1) },
      ...([0, 1] as const).map((row) => ({ label: `Qubit 1 when qubit 0 reads ${row}`, one: chanceGivenRow(psi, row) })),
    ];
  }
  const { qubit, outcome, before } = measured;
  const other = qubit === 0 ? 1 : 0;
  const compared = [
    { label: `Qubit ${other}, after qubit ${qubit} read ${outcome}`, one: chanceOfOne(psi, other) },
    { label: `Qubit ${other}, result not heard`, one: before },
  ];
  return qubit === 0 ? compared : [{ label: `Qubit 1, after it read ${outcome}`, one: chanceOfOne(psi, 1) }, ...compared];
}

type Pair = readonly [Complex, Complex];

/** Each row and each column of the 2 by 2 table, as a unit vector. */
export type Shape = { rows: readonly [Pair, Pair]; cols: readonly [Pair, Pair] };

function unit([a, b]: Pair): Pair | null {
  const size = Math.hypot(a.magnitude(), b.magnitude());
  return size < 1e-6 ? null : [a.scale(1 / size), b.scale(1 / size)];
}

function units(first: Pair, second: Pair, previous?: readonly [Pair, Pair]): readonly [Pair, Pair] {
  const [u, v] = [unit(first), unit(second)];
  // An empty line keeps what it had, or else copies the other one.
  return [u ?? previous?.[0] ?? v!, v ?? previous?.[1] ?? u!];
}

export function shapeOf({ amplitudes: [a, b, c, d] }: StateVector, previous?: Shape): Shape {
  return { rows: units([a, b], [c, d], previous?.rows), cols: units([a, c], [b, d], previous?.cols) };
}

/**
 * The state in which `qubit` reads 1 with chance `p`, while the other qubit's
 * amplitudes among the runs for each reading stay as they were.
 */
export function withChance(shape: Shape, qubit: 0 | 1, p: number) {
  const [zero, one] = [new Complex(Math.sqrt(1 - p)), new Complex(Math.sqrt(p))];
  const [first, second] = qubit === 0 ? shape.rows : shape.cols;
  const [a0, a1] = [first[0].mul(zero), first[1].mul(zero)];
  const [b0, b1] = [second[0].mul(one), second[1].mul(one)];
  const next = new StateVector(qubit === 0 ? [a0, a1, b0, b1] : [a0, b0, a1, b1]);
  const recomputed = shapeOf(next, shape);
  return {
    psi: next,
    shape: qubit === 0 ? { rows: shape.rows, cols: recomputed.cols } : { rows: recomputed.rows, cols: shape.cols },
  };
}

const angle = ({ re, im }: Complex) => Math.atan2(im, re);

/** The amplitude that phases are counted from: the first that is not zero. */
const reference = (psi: StateVector) => psi.amplitudes.find((a) => a.magnitude() > 1e-6)!;

/**
 * Amplitude `i` with its phase counted from the reference, which is real and
 * positive here. The dials and the printed numbers both use this.
 */
export function shownAmplitude(psi: StateVector, i: number) {
  const r = reference(psi);
  return psi.amplitudes[i].mul(r.conjugate().scale(1 / r.magnitude()));
}

/** Phase of amplitude `i`, in radians from the first nonzero one, or null if it is zero. */
export function phaseOf(psi: StateVector, i: number) {
  const a = shownAmplitude(psi, i);
  return a.magnitude() <= 1e-6 ? null : (angle(a) + 2 * Math.PI) % (2 * Math.PI);
}

/** Whether the phase of |11⟩ can be set against another amplitude. */
export const canSetPhase = (psi: StateVector) =>
  psi.amplitudes[3].magnitude() > 1e-6 && psi.amplitudes.slice(0, 3).some((a) => a.magnitude() > 1e-6);

export function withPhase11(psi: StateVector, degrees: number) {
  const [a, b, c, d] = psi.amplitudes;
  const turn = angle(reference(psi)) + (degrees * Math.PI) / 180;
  return new StateVector([a, b, c, new Complex(Math.cos(turn), Math.sin(turn)).scale(d.magnitude())]);
}

/** The four amplitudes as `re,im` pairs. */
export function formatState(psi: StateVector): string {
  return psi.amplitudes.flatMap((a) => [a.re.toFixed(6), a.im.toFixed(6)]).join(",");
}

/** Reads `?tq=`. Null if absent or not a normalised two-qubit state. */
export function parseState(params: { get(key: string): string | null }): StateVector | null {
  const values = params.get("tq")?.split(",").map(Number) ?? [];
  if (values.length !== 8 || !values.every(Number.isFinite)) return null;
  const psi = new StateVector([0, 2, 4, 6].map((i) => new Complex(values[i], values[i + 1])));
  return Math.abs(psi.norm() - 1) < 1e-3 ? psi.normalize() : null;
}
