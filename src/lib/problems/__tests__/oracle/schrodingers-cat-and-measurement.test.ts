import { describe, expect, it } from "vitest";
import { getProblem, getProblemsForLesson } from "../../registry";

/**
 * Recomputed from the numbers in the prompts by stepping the decay law
 * forward in small steps, so nothing is shared with `lib/quantum/halfLife.ts`.
 */
const LESSON = "quantum-mechanics/how-quantum-physics-began/schrodingers-cat-and-measurement";

function stored(slug: string) {
  const answer = getProblem(slug)?.answer;
  if (!answer || answer.type !== "numeric") throw new Error(`numeric problem missing: ${slug}`);
  return answer;
}

/** dP/dt = −P ln 2 / T from P = 1, by the midpoint rule. */
function notDecayed(minutes: number, halfLife: number, steps = 20000) {
  const k = (Math.LN2 / halfLife) * (minutes / steps);
  let p = 1;
  for (let i = 0; i < steps; i++) p -= k * (p - (k * p) / 2);
  return p;
}

describe("oracle: Schrödinger's cat and measurement", () => {
  it("covers every numeric problem of the lesson", () => {
    const numeric = getProblemsForLesson(LESSON)
      .filter((p) => p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(numeric).toEqual(["cat-alive-after-thirty-minutes", "when-the-two-weights-are-equal"]);
  });

  it("cat-alive-after-thirty-minutes", () => {
    const { value } = stored("cat-alive-after-thirty-minutes");
    expect(Math.abs(value - notDecayed(30, 12))).toBeLessThan(1e-5);
  });

  it("when-the-two-weights-are-equal", () => {
    const { value } = stored("when-the-two-weights-are-equal");
    // The half-life that leaves 1/8 after 90 minutes, by bisection.
    let low = 1;
    let high = 90;
    for (let i = 0; i < 40; i++) {
      const middle = (low + high) / 2;
      if (notDecayed(90, middle, 4000) < 1 / 8) low = middle;
      else high = middle;
    }
    expect(Math.abs(value - low)).toBeLessThan(1e-4);
    expect(Math.abs(notDecayed(value, low) - 0.5)).toBeLessThan(1e-5);
  });
});
