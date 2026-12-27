import { describe, expect, it } from "vitest";
import { getProblem, getProblemsForLesson } from "../../registry";

/** The six lessons of chunk wave-mechanics-2. */
const LESSONS = [
  "the-position-and-momentum-operators",
  "the-schrodinger-equation-in-position-space",
  "tunneling-and-the-finite-barrier",
  "wave-mechanics-challenge",
  "wave-packet-dynamics-and-dispersion",
  "what-is-a-wavefunction",
].map((slug) => `quantum-mechanics/wave-mechanics/${slug}`);

/** Midpoint-rule integral of f over [a, b]. */
function integrate(f: (x: number) => number, a: number, b: number, n = 4000): number {
  const h = (b - a) / n;
  let s = 0;
  for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h);
  return s * h;
}

/** One classical Runge-Kutta step of y' = f(y). */
function rk4(f: (y: number[]) => number[], y: number[], h: number): number[] {
  const at = (s: number[], c: number): number[] => y.map((v, i) => v + c * s[i]);
  const k1 = f(y);
  const k2 = f(at(k1, h / 2));
  const k3 = f(at(k2, h / 2));
  const k4 = f(at(k3, h));
  return y.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}

/** Central second difference. */
const second = (f: (x: number) => number, x: number, h = 1e-4): number =>
  (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);

/**
 * sigma(4) by evolving the packet itself, without the spreading law: transform psi(x, 0) to k space,
 * give each component its free phase e^{-i k^2 t / 2}, transform back and take the variance of |psi|^2.
 */
function dispersionSigma(): number {
  const sigma0 = 1;
  const t = 4;
  const dk = 0.04;
  const dx = 0.1;
  const k = Array.from({ length: 201 }, (_, i) => -4 + i * dk);
  // psi(x, 0) is real and even, so its transform is the cosine integral.
  const phi = k.map((q) => integrate((x) => Math.exp(-(x * x) / (4 * sigma0 ** 2)) * Math.cos(q * x), -10, 10, 400));
  let norm = 0;
  let secondMoment = 0;
  for (let x = -20; x <= 20; x += dx) {
    let re = 0;
    let im = 0;
    k.forEach((q, i) => {
      const theta = q * x - (q * q * t) / 2;
      re += phi[i] * Math.cos(theta) * dk;
      im += phi[i] * Math.sin(theta) * dk;
    });
    norm += re * re + im * im;
    secondMoment += x * x * (re * re + im * im);
  }
  return Math.sqrt(secondMoment / norm);
}

/**
 * kappa as the measured growth rate of a solution of -psi''/2 + V0 psi = E psi, integrated by RK4
 * from psi = 1, psi' = 0. Once the growing exponential dominates, ln psi(x + 1) - ln psi(x) = kappa.
 */
function barrierKappa(): number {
  const V0 = 10;
  const E = 6;
  const f = (y: number[]): number[] => [y[1], 2 * (V0 - E) * y[0]];
  const h = 1e-3;
  let y = [1, 0];
  let at5 = 0;
  for (let i = 1; i <= 6000; i++) {
    y = rk4(f, y, h);
    if (i === 5000) at5 = y[0];
  }
  return Math.log(y[0] / at5);
}

/** p = (-i d/dx e^{4ix}) / e^{4ix}, by central difference at x = 0.3. */
function momentumEigenvalue(): number {
  const h = 1e-6;
  const x = 0.3;
  const dRe = (Math.cos(4 * (x + h)) - Math.cos(4 * (x - h))) / (2 * h);
  const dIm = (Math.sin(4 * (x + h)) - Math.sin(4 * (x - h))) / (2 * h);
  // -i (dRe + i dIm) = dIm - i dRe, then divide by e^{4ix}.
  const num = [dIm, -dRe];
  return num[0] * Math.cos(4 * x) + num[1] * Math.sin(4 * x);
}

/** Unwrapped phase of psi(t), from integrating i dpsi/dt = E psi and accumulating each step's rotation. */
function stationaryPhase(): number {
  const E = 3;
  const t = 2;
  const steps = 1000;
  // psi = a + ib, so da/dt = E b and db/dt = -E a.
  const f = (y: number[]): number[] => [E * y[1], -E * y[0]];
  let y = [1, 0];
  let theta = 0;
  for (let i = 0; i < steps; i++) {
    const [a, b] = y;
    y = rk4(f, y, t / steps);
    theta += Math.atan2(a * y[1] - b * y[0], a * y[0] + b * y[1]);
  }
  return theta;
}

/** Level E_n of the L = 10 well as the Rayleigh quotient <psi_n|-1/2 d2/dx2|psi_n>. */
function wellLevel(n: number): number {
  const L = 10;
  const psi = (x: number) => Math.sin((n * Math.PI * x) / L);
  return (
    integrate((x) => -0.5 * psi(x) * second(psi, x, 1e-3), 0, L) / integrate((x) => psi(x) ** 2, 0, L)
  );
}

/** A = 1 / sqrt(integral of 1 over [0, 8]). */
const topHat = (): number => 1 / Math.sqrt(integrate(() => 1, 0, 8));

const RECOMPUTED: Record<string, () => number> = {
  "dispersion-formula-calculation": dispersionSigma,
  "kappa-calculation": barrierKappa,
  "momentum-eigenvalue-calculation": momentumEigenvalue,
  "stationary-phase-calculation": stationaryPhase,
  "synthesis-beat-frequency-calculation": () => wellLevel(2) - wellLevel(1),
  "top-hat-normalization-constant": topHat,
};

describe("oracle: wave-mechanics-2 numeric problems", () => {
  it("covers every numeric problem in the chunk", () => {
    const numeric = LESSONS.flatMap((lesson) => getProblemsForLesson(lesson))
      .filter((p) => p.answer.type === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(numeric).toEqual(Object.keys(RECOMPUTED).sort());
  });

  it.each(Object.keys(RECOMPUTED))("%s", (slug) => {
    const problem = getProblem(slug);
    expect(problem, slug).toBeDefined();
    const answer = problem!.answer;
    if (answer.type !== "numeric") throw new Error(`${slug} is not numeric`);
    expect(Math.abs(RECOMPUTED[slug]() - answer.value)).toBeLessThanOrEqual(answer.tolerance);
  });
});
