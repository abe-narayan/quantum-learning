/**
 * The start of quantum physics in numbers: the light of a hot black body, and
 * the electrons that light frees from a metal. SI units throughout, except
 * energies "Ev", in electronvolts, which are also volts of stopping voltage.
 */
import { K_BOLTZMANN } from "./thermalPhysics";

/* Exact since the SI of 2019. */
export const PLANCK_H = 6.62607015e-34; // J·s
export const ELEMENTARY_CHARGE = 1.602176634e-19; // C
export const SPEED_OF_LIGHT = 299792458; // m/s

/**
 * Work functions in eV, from Table 6.1 of OpenStax, University Physics,
 * volume 3. Other tables differ by some tenths of an eV, because the value
 * depends on how the surface was prepared.
 */
export const WORK_FUNCTION_EV = { sodium: 2.46, aluminum: 4.08, zinc: 4.31 } as const;

/** Planck's law: power a black body gives off, per m² of surface and per Hz. */
export function blackbodyPower(frequencyHz: number, temperatureK: number): number {
  if (frequencyHz === 0) return 0;
  const x = (PLANCK_H * frequencyHz) / (K_BOLTZMANN * temperatureK);
  return (2 * Math.PI * PLANCK_H * frequencyHz ** 3) / SPEED_OF_LIGHT ** 2 / Math.expm1(x);
}

/** The same from classical physics (Rayleigh and Jeans): no Planck constant in it. */
export function classicalBlackbodyPower(frequencyHz: number, temperatureK: number): number {
  return (2 * Math.PI * frequencyHz ** 2 * K_BOLTZMANN * temperatureK) / SPEED_OF_LIGHT ** 2;
}

/** E = hf, in eV. */
export function photonEnergyEv(frequencyHz: number): number {
  return (PLANCK_H * frequencyHz) / ELEMENTARY_CHARGE;
}

/** Frequency of light of this wavelength in vacuum. */
export function frequencyOf(wavelengthNm: number): number {
  return SPEED_OF_LIGHT / (wavelengthNm * 1e-9);
}

/**
 * Einstein's K_max = hf − W, in eV. The stopping voltage in volts is the same
 * number. Negative below the threshold, where no electron comes out.
 */
export function maxKineticEnergyEv(frequencyHz: number, workFunctionEv: number): number {
  return photonEnergyEv(frequencyHz) - workFunctionEv;
}

/** The lowest frequency that frees electrons, f₀ = W/h. */
export function thresholdFrequency(workFunctionEv: number): number {
  return (workFunctionEv * ELEMENTARY_CHARGE) / PLANCK_H;
}
