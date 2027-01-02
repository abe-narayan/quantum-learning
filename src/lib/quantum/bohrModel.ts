/**
 * Bohr's model of the hydrogen atom (1913), with the nucleus held fixed.
 * Energies in electronvolts, lengths in nanometers. `hydrogenAtom.ts` has the
 * same levels from the wave equation, rounded to 13.6 eV.
 */
import { ELEMENTARY_CHARGE, PLANCK_H, SPEED_OF_LIGHT } from "./lightQuanta";

/* CODATA 2022. */
export const HYDROGEN_BINDING_EV = 13.605693;
export const BOHR_RADIUS_NM = 0.0529177;

/** hc, 1239.84 eV nm: the wavelength of a photon times its energy. */
export const HC_EV_NM = ((PLANCK_H * SPEED_OF_LIGHT) / ELEMENTARY_CHARGE) * 1e9;

/** E_n = −13.6057 eV / n². */
export const bohrEnergyEv = (n: number) => -HYDROGEN_BINDING_EV / n ** 2;

/** r_n = n² × 0.0529 nm. */
export const bohrRadiusNm = (n: number) => BOHR_RADIUS_NM * n ** 2;

/** Energy of the photon that links two levels, whichever way the jump goes. */
export const jumpEnergyEv = (from: number, to: number) => Math.abs(bohrEnergyEv(from) - bohrEnergyEv(to));

/** Wavelength in vacuum of that photon. */
export const jumpWavelengthNm = (from: number, to: number) => HC_EV_NM / jumpEnergyEv(from, to);
