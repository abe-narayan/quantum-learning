/**
 * The x–z slice of the Bloch ball. A pure state is a point on the rim, written
 * as degrees from |0⟩ toward |+⟩, and a mixture is the balance point of its
 * states with their weights as masses.
 */
import type { BlochAngles } from "@/lib/quantum/bloch";

export type Point = readonly [x: number, z: number];

const DEG = Math.PI / 180;

export const rim = (degrees: number): Point => [Math.sin(degrees * DEG), Math.cos(degrees * DEG)];

export const degreesOf = ([x, z]: Point) => (Math.atan2(x, z) / DEG + 360) % 360;

export const degreesFromAngles = ({ theta, phi }: BlochAngles) =>
  Math.cos(phi) >= 0 ? theta / DEG : (360 - theta / DEG) % 360;

export const anglesFromDegrees = (degrees: number): BlochAngles =>
  degrees <= 180 ? { theta: degrees * DEG, phi: 0 } : { theta: (360 - degrees) * DEG, phi: Math.PI };

/**
 * A state moved by an arrow key, the way the key points at that part of the
 * circle. No snapping, so that a step of 1° can leave a named state.
 */
export function nudgeDegrees(degrees: number, dx: number, dy: number, fine: boolean) {
  const [x, z] = rim(degrees);
  const along = Math.sign(Math.round((dx * z + dy * x) * 100)) || dx + dy;
  return (degrees + along * (fine ? 1 : 5) + 360) % 360;
}

/** A dragged state, in whole degrees, caught by the four named states. */
export function snapDegrees(degrees: number) {
  const named = Math.round(degrees / 90) * 90;
  return (Math.abs(degrees - named) < 4 ? named : Math.round(degrees)) % 360;
}

/**
 * The second state of the recipe that starts with the pure state `from` and
 * balances at `mixture`: where the line from one through the other leaves the
 * circle, and the weight that then falls on `from`.
 */
export function otherEnd(mixture: Point, from: Point): { end: Point; weight: number } {
  const dx = mixture[0] - from[0];
  const dz = mixture[1] - from[1];
  const square = dx * dx + dz * dz;
  if (square < 1e-12) return { end: from, weight: 1 };
  const s = (-2 * (from[0] * dx + from[1] * dz)) / square;
  return { end: [from[0] + s * dx, from[1] + s * dz], weight: Math.min(1, Math.max(0, 1 - 1 / s)) };
}

const hundredths = (value: number) => Math.round(value * 100) / 100;

/** The weight on `a` that balances `a` and `b` closest to `point`. */
export function weightAt(point: Point, a: Point, b: Point) {
  const dx = a[0] - b[0];
  const dz = a[1] - b[1];
  const along = ((point[0] - b[0]) * dx + (point[1] - b[1]) * dz) / (dx * dx + dz * dz);
  return hundredths(Math.min(1, Math.max(0, along)));
}

/**
 * The weights on |0⟩, |1⟩ and |+⟩ that balance at `point`, clamped into their
 * triangle. x is the weight on |+⟩ and z is p0 − p1.
 */
export function triangleWeights([x, z]: Point) {
  const plus = hundredths(Math.min(1, Math.max(0, x)));
  const p0 = Math.min(1 - plus, hundredths(Math.max(0, (1 - plus + z) / 2)));
  return { p0, p1: Math.max(0, hundredths(1 - plus - p0)) };
}

/** What three decimals would print as 0 or 1 though it is neither. */
const almost = (value: number) =>
  value > 1e-9 && value < 0.0005 ? "<0.001" : value >= 0.9995 && value < 1 - 1e-9 ? ">0.999" : null;

/** 0.50, 0.25, 0.333. */
export const weightText = (weight: number) => almost(weight) ?? weight.toFixed(3).replace(/0$/, "");

/** Three decimals with a true minus sign and no "−0.000". */
export const fixed = (value: number) => (Math.abs(value) < 0.0005 ? "0.000" : value.toFixed(3).replace("-", "−"));

/** An eigenvalue, purity or entropy: 1.000 and 0.000 only where it is exactly that. */
export const readoutText = (value: number) => almost(value) ?? fixed(value);

/** How far a mixed state is from the center. It never reaches the rim, so this is never "1.00". */
export function radiusText(radius: number) {
  const text = radius.toFixed(2);
  return text === "1.00" ? "more than 0.99" : text;
}

/**
 * The angle a link was made from. It keeps thousandths of a radian, so a whole
 * degree comes back up to 0.03 off, and opposite states would not be opposite.
 */
export function linkedDegrees(degrees: number) {
  const whole = Math.round(degrees);
  return Math.abs(degrees - whole) < 0.05 ? whole % 360 : degrees;
}
