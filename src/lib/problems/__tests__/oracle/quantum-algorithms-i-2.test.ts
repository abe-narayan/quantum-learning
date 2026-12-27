import { describe, expect, it } from "vitest";
import { getProblem } from "../../registry";

/** Independent recomputation of every numeric answer in chunk quantum-algorithms-i-2 (no quantum engine imports). */

/** (-1)^(a . b) for bit strings stored as integers. */
function sign(a: number, b: number): number {
  let bits = a & b;
  let s = 1;
  while (bits) {
    if (bits & 1) s = -s;
    bits >>= 1;
  }
  return s;
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const expected: Record<string, () => number> = {
  // Deutsch-Jozsa: P(000) = |2^-n sum_x (-1)^f(x)|^2 with n = 3 and f = 0.
  "dj-constant-function-amplitude": () => (range(8).reduce((sum) => sum + (-1) ** 0, 0) / 8) ** 2,

  // QFT: Im of the (k=3, j=2, N=4) entry, (1/sqrt N) sin(2 pi j k / N).
  "qft-of-basis-state": () => Math.sin((2 * Math.PI * 2 * 3) / 4) / Math.sqrt(4),

  // Phase estimation, t = 2, phi = 1/4: branch x collects phi * 2^(t-1-q) from each set control
  // qubit q (qubit 0 most significant), then the inverse QFT is read out at m = 01.
  "phase-estimation-quarter-phase": () => {
    const angles = range(4).map((x) => {
      const power = range(2).reduce((sum, q) => sum + ((x >> (1 - q)) & 1) * 2 ** (1 - q), 0);
      return 2 * Math.PI * (power / 4 - (x * 1) / 4);
    });
    const re = angles.reduce((sum, a) => sum + Math.cos(a), 0) / 4;
    const im = angles.reduce((sum, a) => sum + Math.sin(a), 0) / 4;
    return re * re + im * im;
  },

  // Simon, n = 2, s = 10: P(z) = sum_y |2^-n sum_{x: f(x)=y} (-1)^(x.z)|^2 at z = 01.
  "simon-measurement-probability-s10": () =>
    range(4).reduce((total, y) => {
      const amplitude = range(4)
        .filter((x) => Math.min(x, x ^ 0b10) === y)
        .reduce((sum, x) => sum + sign(x, 0b01), 0) / 4;
      return total + amplitude * amplitude;
    }, 0),

  // Simon oracle value: f(11) = min(x, x XOR s) with s = 10.
  "simon-oracle-output-s10-x3": () => Math.min(0b11, 0b11 ^ 0b10),
};

describe("oracle: quantum-algorithms-i-2 numeric answers", () => {
  it.each(Object.keys(expected))("%s", (slug) => {
    const problem = getProblem(slug);
    if (problem?.answer.type !== "numeric") throw new Error(`${slug} is not a numeric problem`);
    expect(Math.abs(expected[slug]() - problem.answer.value)).toBeLessThanOrEqual(problem.answer.tolerance);
  });
});
