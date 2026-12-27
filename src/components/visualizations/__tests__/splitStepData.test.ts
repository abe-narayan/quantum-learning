import { describe, expect, it } from "vitest";
import { Complex } from "@/lib/quantum/complex";
import { fft, ifft, momentumGrid } from "@/lib/quantum/fourier";
import {
  harmonicOscillatorPotential,
  infiniteSquareWellEigenstate,
  infiniteSquareWellEnergyLevel,
  infiniteSquareWellPotential,
} from "@/lib/quantum/potentials";
import { SplitOperatorEvolver } from "@/lib/quantum/timeEvolution";
import { createGrid, Wavefunction1D } from "@/lib/quantum/wavefunction";
import { STEP_ERRORS, TALL_WALL_ENERGY } from "../splitStepData";

describe("the numbers in the split-step figures", () => {
  const grid = createGrid(256, 0.08);
  const V = harmonicOscillatorPotential(grid, 1);
  const psi0 = Wavefunction1D.gaussianPacket(grid, { center: -2, width: Math.SQRT1_2, momentum: 0 });
  const T = 2;
  const symmetric = (steps: number) => new SplitOperatorEvolver(grid, V, T / steps).stepMultiple(psi0, steps);

  const simple = (steps: number) => {
    const dt = T / steps;
    const { k } = momentumGrid(grid.n, grid.dx);
    const kinetic = k.map((v) => Complex.fromPolar(1, (-dt * v * v) / 2));
    const potential = V.map((v) => Complex.fromPolar(1, -dt * v));
    let a = psi0.amplitudes.slice();
    for (let s = 0; s < steps; s++) a = ifft(fft(a.map((z, i) => z.mul(potential[i]))).map((z, i) => z.mul(kinetic[i])));
    return new Wavefunction1D(grid, a);
  };

  it("matches the errors against a fine-step run", () => {
    const reference = symmetric(4000);
    const error = (psi: Wavefunction1D) => Math.sqrt(Math.max(0, 2 - 2 * Math.sqrt(reference.overlapProbability(psi))));
    for (const row of STEP_ERRORS) {
      const steps = Math.round(T / row.dt);
      expect(error(simple(steps)) / row.naive).toBeCloseTo(1, 3);
      expect(error(symmetric(steps)) / row.symmetric).toBeCloseTo(1, 3);
    }
  });

  it("matches the start of the two wall runs", () => {
    const g = createGrid(512, 0.03);
    const e1 = infiniteSquareWellEnergyLevel(1, 10);
    for (const wall of [200, 1e6]) {
      const potential = infiniteSquareWellPotential(g, 5, wall);
      const evolver = new SplitOperatorEvolver(g, potential, 0.0002);
      let psi = infiniteSquareWellEigenstate(g, 1, 5);
      for (let k = 1; k <= 5; k++) {
        psi = evolver.stepMultiple(psi, 200);
        const ratio = psi.expectationEnergy(potential) / e1;
        if (wall === 200) expect(ratio).toBeCloseTo(0.998, 3);
        else expect(Math.abs(ratio - TALL_WALL_ENERGY[k])).toBeLessThan(0.6);
        expect(psi.norm()).toBeCloseTo(1, 10);
      }
    }
  });
});
