import { describe, expect, it } from "vitest";
import { getProblem, getProblemsForLesson } from "../../registry";

/**
 * Recomputed from the numbers in the prompts, the exact SI constants and the
 * mass of the electron (CODATA 2022), typed here again. The scattered photon is
 * found from conservation of energy and momentum by bisection, so Compton's
 * formula itself is not used.
 */
const LESSON = "quantum-mechanics/how-quantum-physics-began/photons-and-compton-scattering";
const h = 6.62607015e-34;
const c = 299792458;
const keV = 1.602176634e-16;
const m = 9.1093837139e-31;

function stored(slug: string) {
  const answer = getProblem(slug)?.answer;
  if (!answer || answer.type !== "numeric") throw new Error(`numeric problem missing: ${slug}`);
  return answer;
}

/** Energy before minus energy after, for a photon that leaves with momentum q. */
function surplus(p: number, q: number, theta: number) {
  const x = p - q * Math.cos(theta);
  const y = q * Math.sin(theta);
  return p * c + m * c * c - q * c - Math.sqrt((x * x + y * y) * c * c + (m * c * c) ** 2);
}

function scatteredMomentum(p: number, theta: number) {
  let [low, high] = [0, p];
  for (let i = 0; i < 200; i++) {
    const middle = (low + high) / 2;
    if (surplus(p, middle, theta) > 0) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

describe("oracle: photons and Compton scattering", () => {
  it("covers every numeric problem of the lesson", () => {
    const numeric = getProblemsForLesson(LESSON)
      .filter((p) => p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(numeric).toEqual([
      "angle-from-two-photon-energies",
      "momentum-of-a-red-photon",
      "wavelength-after-scattering-at-120-degrees",
    ]);
  });

  it("momentum-of-a-red-photon", () => {
    const { value, tolerance } = stored("momentum-of-a-red-photon");
    // By way of the energy: p = E/c with E = hf.
    const energy = h * (c / 633e-9);
    expect(Math.abs(value - energy / c / 1e-27)).toBeLessThan(tolerance);
    // The stored value takes h as the prompt rounds it.
    expect(value).toBeCloseTo(6.626 / 6.33, 9);
    expect(Math.abs(value - 1.05)).toBeLessThan(tolerance);
  });

  it("wavelength-after-scattering-at-120-degrees", () => {
    const { value, tolerance } = stored("wavelength-after-scattering-at-120-degrees");
    const after = h / scatteredMomentum(h / 50e-12, (120 * Math.PI) / 180) / 1e-12;
    expect(Math.abs(value - after)).toBeLessThan(tolerance);
    // 50.0 pm and three halves of the 2.426 pm of the prompt.
    expect(value).toBeCloseTo(53.639, 9);
    expect(Math.abs(value - 53.6)).toBeLessThan(tolerance);
  });

  it("angle-from-two-photon-energies", () => {
    const { value, tolerance } = stored("angle-from-two-photon-energies");
    const [p, q] = [(30 * keV) / c, (28 * keV) / c];
    // With both photons fixed, a larger angle means a faster electron, so the surplus falls.
    let [low, high] = [0, Math.PI];
    for (let i = 0; i < 200; i++) {
      const middle = (low + high) / 2;
      if (surplus(p, q, middle) > 0) low = middle;
      else high = middle;
    }
    expect(Math.abs(value - (low * 180) / Math.PI)).toBeLessThan(tolerance);
    // Rounded the way the prompt asks, which is the stored value.
    const rounded = (Math.acos(1 - (44.28 - 41.33) / 2.426) * 180) / Math.PI;
    expect(value).toBeCloseTo(rounded, 9);
  });
});
