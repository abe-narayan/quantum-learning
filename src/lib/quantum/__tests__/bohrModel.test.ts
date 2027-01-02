import { describe, expect, it } from "vitest";
import { BOHR_RADIUS_NM, bohrEnergyEv, bohrRadiusNm, HC_EV_NM, HYDROGEN_BINDING_EV, jumpWavelengthNm } from "../bohrModel";

/* SI: h and e are exact, the electron mass and ε₀ are CODATA 2022. */
const h = 6.62607015e-34;
const e = 1.602176634e-19;
const m = 9.1093837139e-31;
const eps0 = 8.8541878188e-12;

describe("Bohr's model of hydrogen", () => {
  it("has the constants that follow from e, m, h and ε₀", () => {
    expect(HYDROGEN_BINDING_EV).toBeCloseTo((m * e ** 4) / (8 * eps0 ** 2 * h ** 2) / e, 5);
    expect(BOHR_RADIUS_NM).toBeCloseTo(((eps0 * h ** 2) / (Math.PI * m * e ** 2)) * 1e9, 6);
    expect(HC_EV_NM).toBeCloseTo(1239.842, 3);
  });

  it("balances the Coulomb force and the angular momentum n h/2π in every orbit", () => {
    for (const n of [1, 2, 3, 6]) {
      const r = bohrRadiusNm(n) * 1e-9;
      const v = (n * h) / (2 * Math.PI * m * r);
      expect((m * v ** 2 * r * 4 * Math.PI * eps0) / e ** 2).toBeCloseTo(1, 5);
      const joules = (m * v ** 2) / 2 - e ** 2 / (4 * Math.PI * eps0 * r);
      expect(joules / e).toBeCloseTo(bohrEnergyEv(n), 4);
    }
  });

  it("lands within 0.06% of the measured lines", () => {
    // NIST Atomic Spectra Database, wavelengths in air; vacuum for 2 → 1.
    const measured: [number, number, number][] = [
      [3, 2, 656.279], [4, 2, 486.135], [5, 2, 434.0472], [6, 2, 410.1734], [2, 1, 121.56701],
    ];
    for (const [from, to, nm] of measured) expect(Math.abs(jumpWavelengthNm(from, to) / nm - 1)).toBeLessThan(6e-4);
  });
});
