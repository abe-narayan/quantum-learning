/**
 * A photon that hits a free electron at rest (Compton, 1923). Wavelengths in
 * picometers, angles in degrees, energies in keV.
 */
import { ELEMENTARY_CHARGE, PLANCK_H, SPEED_OF_LIGHT } from "./lightQuanta";

/** h/(mₑc) in pm, CODATA 2022. https://physics.nist.gov/cgi-bin/cuu/Value?ecomwl */
export const COMPTON_WAVELENGTH_PM = 2.42631023538;

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** Δλ = (h/mₑc)(1 − cos θ). */
export function comptonShiftPm(angleDeg: number): number {
  return COMPTON_WAVELENGTH_PM * (1 - Math.cos(radians(angleDeg)));
}

/** The angle that gives this increase in wavelength. */
export function comptonAngleDeg(shiftPm: number): number {
  return (Math.acos(1 - shiftPm / COMPTON_WAVELENGTH_PM) * 180) / Math.PI;
}

/** E = hc/λ. */
export function photonEnergyKev(wavelengthPm: number): number {
  return (PLANCK_H * SPEED_OF_LIGHT) / (wavelengthPm * 1e-12) / ELEMENTARY_CHARGE / 1000;
}

/** The wavelength of a photon of this energy. */
export function photonWavelengthPm(energyKev: number): number {
  return photonEnergyKev(1) / energyKev;
}

/** p = h/λ, in kg m/s. */
export function photonMomentum(wavelengthPm: number): number {
  return PLANCK_H / (wavelengthPm * 1e-12);
}
