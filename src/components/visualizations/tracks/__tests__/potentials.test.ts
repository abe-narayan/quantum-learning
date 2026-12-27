import { describe, expect, it } from "vitest";
import { hydrogenEnergyLevel } from "@/lib/quantum/hydrogenAtom";
import { barrierScatteringTransmission } from "@/lib/quantum/scattering";
import {
  BARRIER,
  BOHR_RADIUS,
  BOX,
  COULOMB,
  FINITE,
  HBAR2_2M,
  barrierState,
  boxEnergy,
  boxState,
  finiteState,
  finiteStates,
  hydrogenEnergy,
  hydrogenState,
  oscillatorEnergy,
  oscillatorPotential,
  oscillatorState,
} from "../potentials";

/** The largest |−(ħ²/2m)ψ″ + (V − E)ψ| over the points, by central differences. */
function residual(psi: (x: number) => number, V: (x: number) => number, E: number, points: number[]) {
  const h = 1e-4;
  return Math.max(
    ...points.map((x) =>
      Math.abs((-HBAR2_2M * (psi(x + h) - 2 * psi(x) + psi(x - h))) / (h * h) + (V(x) - E) * psi(x)),
    ),
  );
}

const points = (from: number, to: number) => Array.from({ length: 41 }, (_, i) => from + ((to - from) * i) / 40);
const slope = (f: (x: number) => number, x: number, side: -1 | 1) => (side * (f(x + side * 1e-7) - f(x))) / 1e-7;

describe("the five potentials of the Mechanics figure", () => {
  it("infinite well: each state solves the equation and vanishes at the walls", () => {
    for (const n of [1, 2, 3]) {
      const psi = (x: number) => boxState(n, x);
      expect(residual(psi, () => 0, boxEnergy(n), points(-0.29, 0.29))).toBeLessThan(1e-4);
      expect(psi(BOX.width / 2)).toBe(0);
    }
  });

  it("oscillator: each state solves the equation", () => {
    for (const n of [0, 1, 2, 3, 4]) {
      const psi = (x: number) => oscillatorState(n, x);
      const size = Math.max(...points(-0.6, 0.6).map((x) => Math.abs(psi(x))));
      expect(residual(psi, oscillatorPotential, oscillatorEnergy(n), points(-0.5, 0.5)) / size).toBeLessThan(1e-4);
    }
  });

  it("finite well: four bound states, each solving the equation with a continuous slope", () => {
    const states = finiteStates();
    expect(states.map((s) => s.n)).toEqual([1, 2, 3, 4]);
    const a = FINITE.width / 2;
    const V = (x: number) => (Math.abs(x) < a ? -FINITE.depth : 0);
    for (const state of states) {
      const psi = (x: number) => finiteState(state, x);
      expect(state.energy).toBeGreaterThan(-FINITE.depth);
      expect(state.energy).toBeLessThan(0);
      expect(residual(psi, V, state.energy, [...points(-0.29, 0.29), ...points(0.31, 0.6)])).toBeLessThan(1e-4);
      for (const edge of [-a, a]) {
        expect(slope(psi, edge, -1)).toBeCloseTo(slope(psi, edge, 1), 3);
      }
    }
  });

  it("finite well: a very deep one approaches the infinite well from below", () => {
    const [ground] = finiteStates(1e5, BOX.width);
    const fromFloor = ground.energy + 1e5;
    expect(fromFloor).toBeLessThan(boxEnergy(1));
    expect(fromFloor / boxEnergy(1)).toBeGreaterThan(0.99);
  });

  it("barrier: conserves probability and matches the closed forms on both sides of the top", () => {
    const { height: V0, width: b } = BARRIER;
    for (const E of [2, 4, 8]) {
      const { transmission, reflection, density } = barrierState(E);
      expect(transmission + reflection).toBeCloseTo(1, 12);
      expect(density(1)).toBeCloseTo(transmission, 12);
      // Continuous through both faces.
      for (const face of [-b / 2, b / 2]) expect(density(face - 1e-9)).toBeCloseTo(density(face + 1e-9), 6);
    }
    const q = Math.sqrt((V0 - 2) / HBAR2_2M);
    expect(barrierState(2).transmission).toBeCloseTo(1 / (1 + (V0 * Math.sinh(q * b)) ** 2 / (4 * 2 * (V0 - 2))), 12);
    // The library works in ħ = m = 1: the same energies, lengths rescaled.
    const scaled = b / Math.sqrt(2 * HBAR2_2M);
    expect(barrierState(8).transmission).toBeCloseTo(barrierScatteringTransmission(8, V0, scaled), 12);
  });

  it("hydrogen: the s states are normalized, orthogonal and at the lesson's energies", () => {
    const integral = (f: (r: number) => number) => {
      const dr = 0.001;
      let sum = 0;
      for (let r = dr / 2; r < 90; r += dr) sum += f(r) * dr;
      return sum;
    };
    for (const n of [1, 2, 3] as const) {
      expect(hydrogenEnergy(n)).toBe(hydrogenEnergyLevel(n));
      for (const m of [1, 2, 3] as const) {
        expect(integral((r) => hydrogenState(n, r) * hydrogenState(m, r))).toBeCloseTo(n === m ? 1 : 0, 6);
      }
      // In nm: −(ħ²/2m)u″ − (e²/4πε₀r)u = Eu.
      const u = (x: number) => hydrogenState(n, x / BOHR_RADIUS);
      const size = Math.max(...points(0.02, 0.5).map((x) => Math.abs(u(x)))) * Math.abs(hydrogenEnergy(n));
      expect(residual(u, (x) => -COULOMB / x, hydrogenEnergy(n), points(0.02, 0.5)) / size).toBeLessThan(0.01);
    }
  });
});
