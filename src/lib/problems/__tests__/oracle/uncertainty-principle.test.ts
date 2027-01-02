import { describe, expect, it } from "vitest";
import { getProblem, getProblemsForLesson } from "../../registry";

/**
 * Recomputed from h and the electron mass, typed here, and from a Gaussian
 * packet summed on a grid, so that the limit h/4π is found and not assumed.
 */
const LESSON = "quantum-mechanics/how-quantum-physics-began/the-uncertainty-principle";
const h = 6.62607015e-34;
const m = 9.1093837139e-31;

function stored(slug: string) {
  const answer = getProblem(slug)?.answer;
  if (!answer || answer.type !== "numeric") throw new Error(`numeric problem missing: ${slug}`);
  return answer;
}

/** Standard deviation of a density that is even about zero, sampled on a grid. */
function spread(density: (u: number) => number, reach: number): number {
  let total = 0;
  let squares = 0;
  for (let i = -2000; i <= 2000; i++) {
    const u = (i / 2000) * reach;
    total += density(u);
    squares += u * u * density(u);
  }
  return Math.sqrt(squares / total);
}

/**
 * Δx Δp in J s for the pulse exp(−x²/4): its waves cos(2πx/λ) have the
 * strengths found by summing over the pulse, and each has momentum h/λ.
 */
function productOfPulse(): number {
  const pulse = (x: number) => Math.exp((-x * x) / 4);
  const strength = (waves: number) => {
    let sum = 0;
    for (let i = -400; i <= 400; i++) sum += pulse(i / 20) * Math.cos((2 * Math.PI * waves * i) / 20);
    return sum;
  };
  return spread((x) => pulse(x) ** 2, 12) * h * spread((waves) => strength(waves) ** 2, 1);
}

const smallest = productOfPulse();

describe("oracle: the uncertainty principle", () => {
  it("covers every numeric problem of the lesson", () => {
    const numeric = getProblemsForLesson(LESSON)
      .filter((p) => p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(numeric).toEqual(["electron-released-from-ten-nanometers", "velocity-spread-of-a-dust-grain"]);
  });

  it("the bell-shaped pulse has the product h/4π", () => {
    expect(smallest / (h / (4 * Math.PI))).toBeCloseTo(1, 6);
  });

  it("velocity-spread-of-a-dust-grain", () => {
    const { value, tolerance } = stored("velocity-spread-of-a-dust-grain");
    expect(Math.abs(value - smallest / 1e-6 / 1e-9 / 1e-20)).toBeLessThan(tolerance);
    // The stored value takes ħ/2 as the prompt rounds it.
    expect(value).toBeCloseTo(5.27e-35 / 1e-6 / 1e-9 / 1e-20, 9);
    // "About 60 years" to move 1e-10 m.
    expect(1e-10 / (value * 1e-20) / 3.156e7).toBeCloseTo(60, 0);
  });

  it("electron-released-from-ten-nanometers", () => {
    const { value, tolerance } = stored("electron-released-from-ten-nanometers");
    // Exact spread of a free packet: Δx² grows by (Δp t/m)².
    const t = value * 1e-9;
    const width = Math.hypot(10e-9, ((smallest / 10e-9) * t) / m);
    expect(Math.abs(width / 1e-3 - 1)).toBeLessThan(tolerance / value);
    const rounded = (1e-3 * 10e-9 * 9.11e-31) / 5.27e-35 / 1e-9;
    // The stored value takes ħ/2 and m as the prompt rounds them.
    expect(value).toBeCloseTo(rounded, 9);
  });
});
