import { describe, expect, it } from "vitest";
import { WELL, boundStates, wellSpectrum } from "../wellSpectrum";

const { depth, halfWidth } = WELL;

/* Trapezoid rule, well past where the bound states have died away. */
function integral(f: (x: number) => number) {
  const dx = 0.002;
  let sum = 0;
  for (let i = 0; i <= 12000; i++) sum += f(-12 + i * dx);
  return sum * dx;
}

describe("the finite square well behind the /mastery figure", () => {
  const states = boundStates();

  it("has the three bound states that depth 8 and half-width 1 allow", () => {
    // z0 = a·sqrt(2 V0) = 4 lies between π and 3π/2.
    expect(states).toHaveLength(3);
    for (const { energy } of states) expect(energy).toBeGreaterThan(-depth);
    for (const { energy } of states) expect(energy).toBeLessThan(0);
  });

  it("returns normalized, mutually orthogonal states", () => {
    states.forEach((a, i) => {
      states.forEach((b, j) => {
        expect(integral((x) => a.wave(x) * b.wave(x))).toBeCloseTo(i === j ? 1 : 0, 4);
      });
    });
  });

  it("returns states that solve the Schrödinger equation", () => {
    const h = 1e-4;
    for (const { energy, wave } of states) {
      for (const x of [0.3, 0.7, 1.5, -2.2]) {
        const second = (wave(x + h) - 2 * wave(x) + wave(x - h)) / (h * h);
        const potential = Math.abs(x) < halfWidth ? -depth : 0;
        expect(-second / 2 + potential * wave(x)).toBeCloseTo(energy * wave(x), 4);
      }
    }
  });

  it("is complete: bound weights plus the continuum add up to the packet's norm", () => {
    const { bound, cumulative } = wellSpectrum(50);
    const atZero = bound.reduce((sum, state) => sum + state.weight, 0);
    expect(cumulative[0]).toEqual([atZero, 0]);
    expect(cumulative.at(-1)![0]).toBeCloseTo(1, 3);
    cumulative.slice(1).forEach(([p], i) => expect(p).toBeGreaterThanOrEqual(cumulative[i][0] - 1e-5));
  });
});
