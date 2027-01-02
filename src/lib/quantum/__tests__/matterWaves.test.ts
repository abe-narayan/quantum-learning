import { describe, expect, it } from "vitest";
import {
  deBroglieNm,
  doubleSlit,
  ELECTRON_MASS,
  electronWavelengthNm,
  NEUTRON_MASS,
  PROTON_MASS,
  speedFromWavelength,
} from "../matterWaves";

describe("de Broglie wavelengths", () => {
  it("gives the textbook values", () => {
    expect(deBroglieNm(ELECTRON_MASS, 1e6)).toBeCloseTo(0.7274, 4);
    // Thermal neutrons: 2200 m/s is 1.798 angstrom.
    expect(deBroglieNm(NEUTRON_MASS, 2200)).toBeCloseTo(0.1798, 4);
    expect(electronWavelengthNm(1)).toBeCloseTo(1.22643, 5);
    expect(electronWavelengthNm(54)).toBeCloseTo(0.1669, 4);
  });

  it("agrees between voltage and speed", () => {
    const speed = Math.sqrt((2 * 1.602176634e-19 * 54) / ELECTRON_MASS);
    expect(deBroglieNm(ELECTRON_MASS, speed)).toBeCloseTo(electronWavelengthNm(54), 12);
    expect(speedFromWavelength(ELECTRON_MASS, electronWavelengthNm(54)) / speed).toBeCloseTo(1, 12);
  });

  it("falls with mass at equal speed", () => {
    expect(deBroglieNm(ELECTRON_MASS, 1e5) / deBroglieNm(PROTON_MASS, 1e5)).toBeCloseTo(1836.15, 2);
  });
});

describe("the double slit", () => {
  it("is bright at whole orders and dark halfway between", () => {
    expect(doubleSlit(0, 0.2)).toBe(1);
    for (const order of [0.5, 1.5, 2.5]) expect(doubleSlit(order, 0.2)).toBeCloseTo(0, 12);
    expect(doubleSlit(1, 0.2)).toBeCloseTo((Math.sin(0.2 * Math.PI) / (0.2 * Math.PI)) ** 2, 12);
    // A slit as wide as 1/5 of the separation hides the fifth band.
    expect(doubleSlit(5, 0.2)).toBeCloseTo(0, 12);
  });
});
