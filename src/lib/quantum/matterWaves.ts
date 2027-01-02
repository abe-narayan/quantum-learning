/**
 * De Broglie's λ = h/p for things much slower than light, and the pattern of a
 * double slit. SI units, except wavelengths, which are in nanometers.
 */
import { ELEMENTARY_CHARGE, PLANCK_H } from "./lightQuanta";

/* CODATA 2022, in kg. */
export const ELECTRON_MASS = 9.1093837139e-31;
export const PROTON_MASS = 1.67262192595e-27;
export const NEUTRON_MASS = 1.67492750056e-27;

/** λ = h/(mv). */
export function deBroglieNm(massKg: number, speed: number): number {
  return (PLANCK_H / (massKg * speed)) * 1e9;
}

/** λ = h/√(2mₑeV) for an electron that starts at rest and crosses V volts. */
export function electronWavelengthNm(volts: number): number {
  return (PLANCK_H / Math.sqrt(2 * ELECTRON_MASS * ELEMENTARY_CHARGE * volts)) * 1e9;
}

/** The speed that gives this wavelength, v = h/(mλ). */
export function speedFromWavelength(massKg: number, wavelengthNm: number): number {
  return PLANCK_H / (massKg * wavelengthNm * 1e-9);
}

/**
 * Chance of landing at a small angle behind two slits, with the middle taken as
 * 1. `order` is the angle in units of λ/d, so the bright bands are at whole
 * numbers; `widthRatio` is slit width over the distance d between the slits.
 */
export function doubleSlit(order: number, widthRatio: number): number {
  const half = Math.PI * order * widthRatio;
  const oneSlit = half === 0 ? 1 : (Math.sin(half) / half) ** 2;
  return oneSlit * Math.cos(Math.PI * order) ** 2;
}
