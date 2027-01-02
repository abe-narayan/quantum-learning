import { describe, expect, it } from "vitest";
import { getProblem, getProblemsForLesson } from "../../registry";

/**
 * Recomputed from the numbers in the prompts and the exact SI constants, typed
 * here again, so nothing is shared with `lib/quantum/lightQuanta.ts`.
 */
const LESSON = "quantum-mechanics/how-quantum-physics-began/blackbody-radiation-and-the-photoelectric-effect";
const h = 6.62607015e-34;
const c = 299792458;
const e = 1.602176634e-19;

function stored(slug: string) {
  const answer = getProblem(slug)?.answer;
  if (!answer || answer.type !== "numeric") throw new Error(`numeric problem missing: ${slug}`);
  return answer;
}

describe("oracle: blackbody radiation and the photoelectric effect", () => {
  it("covers every numeric problem of the lesson", () => {
    const numeric = getProblemsForLesson(LESSON)
      .filter((p) => p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(numeric).toEqual(["photoelectric-max-kinetic-energy", "planck-constant-from-stopping-voltages"]);
  });

  it("photoelectric-max-kinetic-energy", () => {
    const { value, tolerance } = stored("photoelectric-max-kinetic-energy");
    // In joules first: light of 250 nm, work function 4.08 eV.
    const joules = (h * c) / 250e-9 - 4.08 * e;
    expect(Math.abs(value - joules / e)).toBeLessThan(tolerance);
    // The stored value is the one the rounded hc of the prompt gives.
    expect(value).toBeCloseTo(0.88, 9);
  });

  it("planck-constant-from-stopping-voltages", () => {
    const { value, tolerance } = stored("planck-constant-from-stopping-voltages");
    // Two equations eV = hf − W in the unknowns h and W, by Cramer's rule.
    const [f1, v1, f2, v2] = [12e14, 0.65, 15e14, 1.89];
    const determinant = f1 * -1 - f2 * -1;
    const fromReadings = (e * v1 * -1 - e * v2 * -1) / determinant;
    expect(Math.abs(value - fromReadings / 1e-34)).toBeLessThan(tolerance);
    // The stored value takes e as the prompt rounds it.
    expect(value).toBeCloseTo((fromReadings * (1.602e-19 / e)) / 1e-34, 9);
    // The readings are those of zinc, W = 4.31 eV, rounded to 0.01 V.
    for (const [f, v] of [[f1, v1], [f2, v2]]) expect(Math.abs((h * f) / e - 4.31 - v)).toBeLessThan(0.005);
    expect(Math.abs(value - h / 1e-34)).toBeLessThan(tolerance);
  });
});
