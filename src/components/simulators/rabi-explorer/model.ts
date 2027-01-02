/**
 * A two-level system under a square drive pulse, in the rotating frame.
 *
 * Ω is the site's Rabi frequency: on resonance P(1) = sin²(Ωt). Δ is the drive
 * frequency minus the qubit's. With ħ = 1 and |0⟩ first,
 * H = [[0, Ω], [Ω, −Δ]], which turns the Bloch vector about (Ω, 0, Δ/2) at
 * twice the rate √(Ω² + (Δ/2)²).
 */
import { rotate, type Vec3 } from "@/components/figure/blochGeometry";

export const rabiRate = (omega: number, detuning: number) => Math.hypot(omega, detuning / 2);

/** The most P(1) reaches, at any pulse length. */
export const highestChance = (omega: number, detuning: number) => (omega / rabiRate(omega, detuning)) ** 2;

export const chanceOfOne = (t: number, omega: number, detuning: number) =>
  highestChance(omega, detuning) * Math.sin(rabiRate(omega, detuning) * t) ** 2;

export function turnAxis(omega: number, detuning: number): Vec3 {
  const rate = rabiRate(omega, detuning);
  return [omega / rate, 0, detuning / 2 / rate];
}

/** How far a pulse of length t has turned the Bloch vector, in radians. */
export const turnAngle = (t: number, omega: number, detuning: number) => 2 * rabiRate(omega, detuning) * t;

export const blochVector = (t: number, omega: number, detuning: number): Vec3 =>
  rotate([0, 0, 1], turnAxis(omega, detuning), turnAngle(t, omega, detuning));

/** The turn in whole degrees, for a pulse of any length but zero never "0°". */
export function turnText(t: number, omega: number, detuning: number) {
  const degrees = Math.round((turnAngle(t, omega, detuning) * 180) / Math.PI);
  return degrees === 0 && t > 0 ? "under 1°" : `${degrees}°`;
}

/**
 * A probability as a percentage that never rounds up to 100% or down to 0%.
 * The two limits are those of the sphere beside the readout (`percent` in
 * figure/Bloch), so that the two never disagree about certainty.
 */
export function chance(p: number) {
  if (p < 1e-9) return "0%";
  if (p > 1 - 1e-9) return "100%";
  if (p < 0.005) return "under 1%";
  if (p > 0.99995) return "over 99.99%";
  if (p > 0.995) return `${(100 * p).toFixed(2)}%`;
  return `${Math.round(100 * p)}%`;
}
