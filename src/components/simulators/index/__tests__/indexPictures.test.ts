/**
 * The pictures on /simulators are computed, so their numbers are checked here
 * against closed forms. `createElement` rather than JSX: vitest's `include` is
 * `*.test.ts`.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SIMULATORS, SIMULATOR_GROUPS } from "@/lib/simulators";
import { radialR } from "../../hydrogen-orbital-explorer/hydrogen";
import {
  amplitude,
  averageCut,
  chshAt,
  circuitSteps,
  groverRound,
  hadamardTurn,
  middleFlipSyndrome,
  mixedPoint,
  orbitalSlice,
  periodFinding,
  purityUnderNoise,
  rabiCurve,
  scatteredPacket,
  threeViewsState,
  twoQubitOutcomes,
} from "../data";
import { PLATE } from "../plate";

const items = PLATE.flatMap((group) => group.items);

describe("the simulators index", () => {
  it("shows every registered simulator once, three to a group", () => {
    expect(items.map((item) => item.id).sort()).toEqual(SIMULATORS.map((s) => s.id).sort());
    for (const group of PLATE) expect(group.items).toHaveLength(3);
    // "Next:" on a simulator page follows the registry, so the two orders are one.
    expect(items.map((item) => item.id)).toEqual(SIMULATORS.map((s) => s.id));
  });

  it("keeps an anchor for every registry group", () => {
    const anchors = PLATE.flatMap((group) => [group.id, group.also]);
    for (const group of SIMULATOR_GROUPS) expect(anchors).toContain(group.id);
  });

  const pictures = items.map((item) => [item.id, renderToStaticMarkup(createElement(item.Picture))] as const);

  it.each(pictures)("%s is a described 308 by 236 picture with finite coordinates", (_, svg) => {
    expect(svg).toMatch(/^<svg width="308" height="236"[^>]* role="img" aria-label="[^"]{40,}"/);
    expect(svg).not.toMatch(/NaN|Infinity|undefined/);
  });

  // Next sends each picture twice, as markup and in its payload.
  it("keeps the pictures small", () => {
    expect(pictures.reduce((sum, [, svg]) => sum + svg.length, 0)).toBeLessThan(65_000);
  });
});

describe("the numbers in the pictures", () => {
  it("turns |0⟩ into |+⟩ under H", () => {
    const end = hadamardTurn().at(-1)!;
    expect(end.x).toBeCloseTo(1, 10);
    expect(end.y).toBeCloseTo(0, 10);
    expect(end.z).toBeCloseTo(0, 10);
  });

  it("has |z|² = 1/2 and probabilities 3/4 and 1/4", () => {
    expect(amplitude.magnitudeSquared()).toBeCloseTo(0.5, 12);
    const { alpha, beta } = threeViewsState();
    expect(alpha.magnitudeSquared()).toBeCloseTo(0.75, 12);
    expect(beta.magnitudeSquared()).toBeCloseTo(0.25, 12);
  });

  it("builds the Bell pair", () => {
    const { product, bell } = twoQubitOutcomes();
    product.forEach((p) => expect(p).toBeCloseTo(0.25, 12));
    [0.5, 0, 0, 0.5].forEach((p, i) => expect(bell[i]).toBeCloseTo(p, 12));
    expect(circuitSteps()).toEqual([["00"], ["00", "10"], ["00", "11"]]);
  });

  it("follows S = 2(cos θ + sin θ)", () => {
    for (const degrees of [-45, 0, 20, 45, 90, 135]) {
      const t = (degrees * Math.PI) / 180;
      expect(chshAt(degrees)).toBeCloseTo(2 * (Math.cos(t) + Math.sin(t)), 10);
    }
  });

  it("reflects most of the packet and loses none", () => {
    const { back, through, energy, density, dx } = scatteredPacket();
    // <p²>/2 for momentum 2 and position spread 3, the run the simulator opens on.
    expect(energy).toBeCloseTo((4 + 1 / (4 * 3 ** 2)) / 2, 3);
    expect(density.reduce((a, b) => a + b, 0) * dx).toBeCloseTo(1, 4);
    // The closed form for this square barrier, averaged over the packet's momenta, gives 19.9%.
    expect(through).toBeGreaterThan(0.195);
    expect(through).toBeLessThan(0.202);
    expect(back).toBeGreaterThan(0.79);
  });

  it("gives the 3p dots the sign of R₃₁ cos θ, with a node at 6 Bohr radii", () => {
    const { dots, node } = orbitalSlice(200);
    expect(node).toBeCloseTo(6, 6);
    for (const { x, z, positive } of dots) expect(positive).toBe(radialR(3, 1, Math.hypot(x, z)) * z > 0);
  });

  it("matches the Rabi formula", () => {
    for (const detuning of [0, 2]) {
      const rate = Math.hypot(detuning, 2);
      for (const [t, p] of rabiCurve(detuning)) {
        expect(p).toBeCloseTo((4 / rate ** 2) * Math.sin((rate * t) / 2) ** 2, 5);
      }
    }
  });

  it("raises the marked Grover amplitude to 5/(4√2) in one round", () => {
    const { oracle, reflect, mean } = groverRound();
    expect(oracle[5]).toBeCloseTo(-1 / Math.sqrt(8), 12);
    expect(mean).toBeCloseTo(3 / (4 * Math.sqrt(8)), 12);
    expect(reflect[5]).toBeCloseTo(5 / (2 * Math.sqrt(8)), 12);
  });

  it("finds period 6 and six peaks", () => {
    const { powers, period, outcomes } = periodFinding();
    expect(period).toBe(6);
    powers.slice(period).forEach((v, i) => expect(v).toBe(powers[i]));
    expect(outcomes.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 8);
    for (let k = 0; k < 6; k++) expect(outcomes[Math.round((k * 128) / 6)]).toBeGreaterThan(0.1);
  });

  // The contour lines rely on this symmetry between the four quadrants.
  it("averages 2 + sin 4β sin 2γ cut edges on the square", () => {
    for (const gamma of [0.3, 1.1, 2.4]) {
      for (const beta of [0.2, 0.7, 1.3]) {
        expect(averageCut(gamma, beta)).toBeCloseTo(2 + Math.sin(4 * beta) * Math.sin(2 * gamma), 10);
      }
    }
  });

  it("puts the half-and-half mixture at (1/2, 0, 1/2)", () => {
    const { x, y, z } = mixedPoint();
    expect([x, y, z].map((v) => Math.round(v * 1e12) / 1e12)).toEqual([0.5, 0, 0.5]);
  });

  it("dephases to 1/2 and damps through 0.875 back toward 1", () => {
    const phase = purityUnderNoise("phase");
    expect(phase[10]).toBeCloseTo((1 + 0.85 ** 20) / 2, 10);
    const energy = purityUnderNoise("energy");
    expect(Math.min(...energy)).toBeCloseTo(0.875, 2);
    expect(energy.at(-1)).toBeGreaterThan(0.99);
  });

  it("lights both checks for a middle flip", () => {
    expect(middleFlipSyndrome()).toEqual([1, 1]);
  });
});
