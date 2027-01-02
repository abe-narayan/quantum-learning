import { describe, expect, it } from "vitest";
import { getProblem, getProblemsForLesson } from "../../registry";

/**
 * Recomputed from the numbers in the prompts, with the constants typed here
 * again, so nothing is shared with `lib/quantum/matterWaves.ts`.
 */
const LESSON = "quantum-mechanics/how-quantum-physics-began/matter-waves-and-the-de-broglie-wavelength";
const h = 6.62607015e-34;
const e = 1.602176634e-19;
const c = 299792458;
const electron = 9.1093837139e-31;
const proton = 1.67262192595e-27;

function stored(slug: string) {
  const answer = getProblem(slug)?.answer;
  if (!answer || answer.type !== "numeric") throw new Error(`numeric problem missing: ${slug}`);
  return answer;
}

describe("oracle: matter waves", () => {
  it("covers every numeric problem of the lesson", () => {
    const numeric = getProblemsForLesson(LESSON)
      .filter((p) => p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(numeric).toEqual(["electron-speed-from-a-nickel-crystal", "electrons-after-200-volts", "wavelength-of-a-moving-electron"]);
  });

  it("wavelength-of-a-moving-electron", () => {
    const { value, tolerance } = stored("wavelength-of-a-moving-electron");
    // Through the Compton wavelength: λ = (h/mc)(c/v).
    const exact = 2.42631023538e-3 * (c / 2.5e6);
    expect(Math.abs(value - exact)).toBeLessThan(tolerance / 10);
    // With relativity the answer changes by far less than the tolerance.
    expect(Math.abs(value - exact * Math.sqrt(1 - (2.5e6 / c) ** 2))).toBeLessThan(tolerance / 10);
    // The stored value takes h and m as the prompt rounds them.
    expect(value).toBeCloseTo(6.626 / (9.109 * 2.5), 9);
  });

  it("electrons-after-200-volts", () => {
    const { value, tolerance } = stored("electrons-after-200-volts");
    // Through the speed: eV = mv²/2, then h/(mv).
    const speed = Math.sqrt((2 * e * 200) / electron);
    expect(Math.abs(value - (h / (electron * speed)) * 1e9)).toBeLessThan(tolerance / 10);
    // The stored value takes the prompt's rounded h, m and e, by the same route.
    const rounded = Math.sqrt((2 * 1.602e-19 * 200) / 9.109e-31);
    expect(value).toBeCloseTo((6.626e-34 / (9.109e-31 * rounded)) * 1e9, 12);
    // The short form of the lesson is accepted.
    expect(Math.abs(value - 1.226 / Math.sqrt(200))).toBeLessThan(tolerance);
    // The relativistic momentum, p²c² = T² + 2Tmc², is inside the tolerance too.
    const T = e * 200;
    const p = Math.sqrt(T ** 2 + 2 * T * electron * c ** 2) / c;
    expect(Math.abs(value - (h / p) * 1e9)).toBeLessThan(tolerance / 10);
  });

  it("electron-speed-from-a-nickel-crystal", () => {
    const { value, tolerance } = stored("electron-speed-from-a-nickel-crystal");
    // Find the speed by bisection: the peak of a slower electron is at a larger angle.
    const angle = (v: number) => (Math.asin(Math.min(1, h / (electron * v) / 0.215e-9)) * 180) / Math.PI;
    let low = 1e6;
    let high = 1e7;
    for (let i = 0; i < 80; i++) {
      const mid = (low + high) / 2;
      if (angle(mid) > 44) low = mid;
      else high = mid;
    }
    expect(Math.abs(value - low / 1e6)).toBeLessThan(tolerance / 10);
    // The stored value takes h and m as the prompt rounds them.
    expect(value).toBeCloseTo((low / 1e6) * (6.626e-34 / h) * (electron / 9.109e-31), 6);
    // A wavelength rounded to 0.149 nm is accepted.
    expect(Math.abs(value - 6.626e-34 / (9.109e-31 * 0.149e-9) / 1e6)).toBeLessThan(tolerance);
    // The peak belongs to 65 V, whose speed the solution quotes as 4.78.
    expect(Math.sqrt((2 * e * 65) / electron) / 1e6).toBeCloseTo(4.78, 2);
  });

  it("which-beam-can-a-crystal-diffract", () => {
    const sine = (m: number, v: number) => h / (m * v) / 0.3e-9;
    const degrees = (s: number) => (Math.asin(s) * 180) / Math.PI;
    expect(degrees(sine(electron, 3e6))).toBeCloseTo(53.9, 1);
    expect(degrees(sine(proton, 3e6))).toBeLessThan(0.1);
    expect(sine(electron, 3e3)).toBeGreaterThan(1);
    expect(sine(1e-9, 1e-3)).toBeLessThan(1e-11);
    const answer = getProblem("which-beam-can-a-crystal-diffract")?.answer;
    expect(answer?.type === "multiple-choice" && answer.correctOptionId).toBe("c");
  });
});
