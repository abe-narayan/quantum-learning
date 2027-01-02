import { describe, expect, it } from "vitest";
import {
  blackbodyPower,
  classicalBlackbodyPower,
  frequencyOf,
  maxKineticEnergyEv,
  photonEnergyEv,
  thresholdFrequency,
  WORK_FUNCTION_EV,
} from "../lightQuanta";

/** Stefan-Boltzmann constant, W/(m² K⁴), CODATA 2018. */
const SIGMA = 5.670374419e-8;

describe("the light of a black body", () => {
  it.each([3000, 4500, 6000])("adds up to the Stefan-Boltzmann law at %i K", (T) => {
    const step = 1e11;
    let total = 0;
    for (let f = step; f < 4e15; f += step) total += blackbodyPower(f, T) * step;
    expect(total / (SIGMA * T ** 4)).toBeCloseTo(1, 6);
  });

  it("peaks at hf = 2.8214 kT", () => {
    const T = 6000;
    let best = 0;
    for (let f = 1e11; f < 1e15; f += 1e11) if (blackbodyPower(f, T) > blackbodyPower(best, T)) best = f;
    expect((6.62607015e-34 * best) / (1.380649e-23 * T)).toBeCloseTo(2.8214, 2);
  });

  it("agrees with the classical law at low frequency and not at high", () => {
    const ratio = (f: number) => classicalBlackbodyPower(f, 6000) / blackbodyPower(f, 6000);
    expect(ratio(1e10)).toBeCloseTo(1, 4);
    // (e^x − 1)/x at x = hf/kT = 7.99874
    expect(ratio(1e15)).toBeCloseTo((Math.exp(7.998738) - 1) / 7.998738, 1);
  });
});

describe("the photoelectric effect", () => {
  it("gives a photon hc/λ, 1239.84 eV nm over the wavelength", () => {
    for (const nm of [250, 400, 700]) expect(photonEnergyEv(frequencyOf(nm))).toBeCloseTo(1239.84198 / nm, 5);
  });

  it("frees an electron with no energy left exactly at the threshold", () => {
    for (const W of Object.values(WORK_FUNCTION_EV)) expect(maxKineticEnergyEv(thresholdFrequency(W), W)).toBeCloseTo(0, 12);
    expect(thresholdFrequency(WORK_FUNCTION_EV.sodium) / 1e14).toBeCloseTo(5.948, 3);
  });

  it("has the slope h/e for every metal", () => {
    for (const W of Object.values(WORK_FUNCTION_EV)) {
      expect((maxKineticEnergyEv(1.5e15, W) - maxKineticEnergyEv(1e15, W)) / 5e14).toBeCloseTo(4.135667696e-15, 22);
    }
  });
});
