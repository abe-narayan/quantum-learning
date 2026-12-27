import { describe, expect, it } from "vitest";
import { blochStateFromAngles } from "@/lib/quantum/bloch";
import { convexCombination, pureStateDensityMatrix } from "@/lib/quantum/densityMatrix";
import {
  anglesFromDegrees,
  degreesFromAngles,
  degreesOf,
  nudgeDegrees,
  otherEnd,
  rim,
  triangleWeights,
  weightAt,
  type Point,
} from "../model";

const mix = (a: number, b: number, weight: number) =>
  convexCombination([
    { probability: weight, density: pureStateDensityMatrix(blochStateFromAngles(anglesFromDegrees(a))) },
    { probability: 1 - weight, density: pureStateDensityMatrix(blochStateFromAngles(anglesFromDegrees(b))) },
  ]);

/** The balance point of two states. */
const balance = (a: number, b: number, weight: number): Point => [
  weight * rim(a)[0] + (1 - weight) * rim(b)[0],
  weight * rim(a)[1] + (1 - weight) * rim(b)[1],
];

describe("the second recipe", () => {
  it("gives the same density matrix as the first, wherever it starts", () => {
    for (const [a, b, weight] of [
      [0, 180, 0.75],
      [0, 120, 0.6],
      [30, 250, 0.1],
      [90, 270, 0.5],
    ]) {
      for (let start = 0; start < 360; start += 15) {
        const { end, weight: q } = otherEnd(balance(a, b, weight), rim(start));
        expect(Math.hypot(...end)).toBeCloseTo(1, 9);
        expect(mix(start, degreesOf(end), q).equals(mix(a, b, weight), 1e-9)).toBe(true);
      }
    }
  });

  it("puts all the weight on the one state when the mixture is pure", () => {
    expect(otherEnd(rim(0), rim(0))).toEqual({ end: rim(0), weight: 1 });
    const { end, weight } = otherEnd(rim(0), rim(100));
    expect(weight).toBeCloseTo(0, 9);
    expect(end[1]).toBeCloseTo(1, 9);
  });
});

describe("dragging the mixture point", () => {
  it("reads back the weight of a point on the line, clamped to its ends", () => {
    expect(weightAt(balance(0, 120, 0.6), rim(0), rim(120))).toBe(0.6);
    expect(weightAt([0, 3], rim(0), rim(180))).toBe(1);
    expect(weightAt([0, -3], rim(0), rim(180))).toBe(0);
  });

  it("keeps the three weights a probability distribution anywhere in the drawing", () => {
    for (let x = -1.5; x <= 1.5; x += 0.073) {
      for (let z = -1.5; z <= 1.5; z += 0.067) {
        const { p0, p1 } = triangleWeights([x, z]);
        expect(p0).toBeGreaterThanOrEqual(0);
        expect(p1).toBeGreaterThanOrEqual(0);
        expect(p0 + p1).toBeLessThanOrEqual(1 + 1e-12);
      }
    }
    expect(triangleWeights([0.25, 0.25])).toEqual({ p0: 0.5, p1: 0.25 });
  });
});

describe("arrow keys on a state", () => {
  it("leave a named state by 1 degree with Shift, and by 5 without", () => {
    expect(nudgeDegrees(90, 1, 0, true)).toBeCloseTo(91, 9);
    expect(nudgeDegrees(90, 0, -1, true)).toBeCloseTo(89, 9);
    expect(nudgeDegrees(0, -1, 0, true)).toBeCloseTo(359, 9);
    expect(nudgeDegrees(180, 1, 0, false)).toBeCloseTo(175, 9);
  });
});

describe("angles on the slice", () => {
  it("round-trips through θ and φ", () => {
    for (let degrees = 0; degrees < 360; degrees += 7.5) {
      expect(degreesFromAngles(anglesFromDegrees(degrees))).toBeCloseTo(degrees, 9);
    }
  });
});
