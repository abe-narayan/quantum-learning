import { describe, expect, it } from "vitest";
import {
  COMPTON_WAVELENGTH_PM,
  comptonAngleDeg,
  comptonShiftPm,
  photonEnergyKev,
  photonMomentum,
  photonWavelengthPm,
} from "../comptonScattering";

const c = 299792458;
const keV = 1.602176634e-16;
/** Electron mass, CODATA 2022, kg. */
const m = 9.1093837139e-31;

describe("Compton scattering", () => {
  it("uses h/(mc)", () => {
    expect(COMPTON_WAVELENGTH_PM / ((6.62607015e-34 / (m * c)) * 1e12)).toBeCloseTo(1, 8);
  });

  it.each([
    [71.1, 90],
    [20, 180],
    [2, 35],
    [500000, 120],
  ])("conserves energy and momentum for %f pm at %f degrees", (before, angle) => {
    const after = before + comptonShiftPm(angle);
    const theta = (angle * Math.PI) / 180;
    const px = photonMomentum(before) - photonMomentum(after) * Math.cos(theta);
    const py = photonMomentum(after) * Math.sin(theta);
    // Relativistic energy of the electron that takes up the missing momentum.
    const electron = Math.sqrt((px * px + py * py) * c * c + (m * c * c) ** 2);
    const total = (photonEnergyKev(after) * keV + electron) / (photonEnergyKev(before) * keV + m * c * c);
    expect(total).toBeCloseTo(1, 10);
  });

  it("goes back from the shift to the angle and from the energy to the wavelength", () => {
    for (const angle of [10, 90, 135, 180]) expect(comptonAngleDeg(comptonShiftPm(angle))).toBeCloseTo(angle, 5);
    expect(photonWavelengthPm(photonEnergyKev(71.1))).toBeCloseTo(71.1, 9);
  });
});
