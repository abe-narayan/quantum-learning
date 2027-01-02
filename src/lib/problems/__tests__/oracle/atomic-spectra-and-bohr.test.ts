import { describe, expect, it } from "vitest";
import { getProblem, getProblemsForLesson } from "../../registry";

/**
 * Recomputed from e, h, c, the electron mass and ε₀, typed here, so nothing is
 * shared with `lib/quantum/bohrModel.ts`. h, e and c are exact; the other two
 * are CODATA 2022. A stored answer is what the constants printed in the prompt
 * give, and the exact physics has to land inside its tolerance.
 */
const LESSON = "quantum-mechanics/how-quantum-physics-began/atomic-spectra-and-the-bohr-model";
const h = 6.62607015e-34;
const c = 299792458;
const e = 1.602176634e-19;
const m = 9.1093837139e-31;
const eps0 = 8.8541878188e-12;

/* Force balance and mvr = nh/2π, in SI units. */
const radius = (n: number) => (n ** 2 * eps0 * h ** 2) / (Math.PI * m * e ** 2);
const energy = (n: number) => -(e ** 2) / (8 * Math.PI * eps0 * radius(n));

function stored(slug: string) {
  const answer = getProblem(slug)?.answer;
  if (!answer || answer.type !== "numeric") throw new Error(`numeric problem missing: ${slug}`);
  return answer;
}

describe("oracle: atomic spectra and the Bohr model", () => {
  it("covers every numeric problem of the lesson", () => {
    const numeric = getProblemsForLesson(LESSON)
      .filter((p) => p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(numeric).toEqual([
      "hydrogen-four-to-three-wavelength",
      "ionize-hydrogen-from-second-level",
      "radius-of-the-fourth-bohr-orbit",
    ]);
  });

  it("ionize-hydrogen-from-second-level", () => {
    const { value, tolerance } = stored("ionize-hydrogen-from-second-level");
    expect(value).toBeCloseTo(13.6 / 4, 9);
    expect(Math.abs(value + energy(2) / e)).toBeLessThan(tolerance);
  });

  it("radius-of-the-fourth-bohr-orbit", () => {
    const { value, tolerance } = stored("radius-of-the-fourth-bohr-orbit");
    expect(value).toBeCloseTo(0.212 * (4 / 2) ** 2, 9);
    expect(Math.abs(value - radius(4) * 1e9)).toBeLessThan(tolerance);
    // The radius printed in the prompt.
    expect(radius(2) * 1e9).toBeCloseTo(0.212, 3);
  });

  it("hydrogen-four-to-three-wavelength", () => {
    const { value, tolerance } = stored("hydrogen-four-to-three-wavelength");
    const nm = ((h * c) / (energy(4) - energy(3))) * 1e9;
    // The difference of the levels is 13.6 × 7/144 eV, with the prompt's 13.6 and 1240.
    expect(value).toBeCloseTo((1240 * 144) / (13.6 * 7), 9);
    expect(Math.abs(value - nm)).toBeLessThan(tolerance);
    // Levels rounded to 0.01 eV are accepted too.
    expect(Math.abs(value - 1240 / (1.51 - 0.85))).toBeLessThan(tolerance);
  });

  it("photon-hydrogen-cannot-absorb: exactly one photon fits no level", () => {
    const problem = getProblem("photon-hydrogen-cannot-absorb");
    if (problem?.question.type !== "multiple-choice" || problem.answer.type !== "multiple-choice") throw new Error("missing");
    const levels = Array.from({ length: 60 }, (_, i) => energy(i + 1) / e);
    const refused = problem.question.options.filter(({ text }) => {
      const reached = energy(2) / e + Number(/[\d.]+/.exec(text)![0]);
      return reached < 0 && !levels.some((level) => Math.abs(level - reached) < 0.01);
    });
    expect(refused.map((o) => o.id)).toEqual([problem.answer.correctOptionId]);
  });
});
