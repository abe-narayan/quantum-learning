import { describe, expect, it } from "vitest";
import { getAllProblems, getProblem } from "../../registry";
import { defaultParamValues, getPreset } from "@/components/simulators/wavefunction-explorer/presets";

const CHUNK_LESSONS = [
  "expectation-values-in-position-space",
  "free-particle-wave-packets",
  "momentum-space-and-the-fourier-transform",
  "numerically-evolving-quantum-states",
  "probability-density-and-normalization",
  "the-harmonic-oscillator-in-position-space",
  "the-infinite-square-well",
].map((slug) => `quantum-mechanics/wave-mechanics/${slug}`);

/** Asserts the stored answer sits within the problem's own tolerance of the recomputed one. */
function expectStored(slug: string, recomputed: number) {
  const problem = getProblem(slug);
  if (!problem || problem.answer.type !== "numeric") throw new Error(`numeric problem missing: ${slug}`);
  expect(Math.abs(problem.answer.value - recomputed)).toBeLessThanOrEqual(problem.answer.tolerance ?? 0);
}

/** For a whole-number answer, which is graded exactly: the numerical estimate lands on it. */
function expectStoredCount(slug: string, estimate: number) {
  expect(estimate).toBeCloseTo(Math.round(estimate), 3);
  expectStored(slug, Math.round(estimate));
}

/** Trapezoidal integral of f over [a, b]. */
function integrate(f: (x: number) => number, a: number, b: number, steps = 4000): number {
  const h = (b - a) / steps;
  let sum = (f(a) + f(b)) / 2;
  for (let i = 1; i < steps; i++) sum += f(a + i * h);
  return sum * h;
}

/**
 * Lowest-but-`level` eigenvalue (level 0 is the ground state) of H = -(1/2) d2/dx2 + V
 * with psi = 0 at both ends of [a, b]: finite differences give a tridiagonal matrix,
 * and bisection on its Sturm sequence counts the eigenvalues below a trial energy.
 */
function eigenvalue(V: (x: number) => number, a: number, b: number, level: number, points = 4000): number {
  const h = (b - a) / (points + 1);
  const diagonal = Array.from({ length: points }, (_, i) => 1 / (h * h) + V(a + (i + 1) * h));
  const offSquared = 1 / (4 * h ** 4);
  const countBelow = (energy: number) => {
    let count = 0;
    let pivot = 1;
    for (let i = 0; i < points; i++) {
      pivot = diagonal[i] - energy - (i === 0 ? 0 : offSquared / pivot);
      if (pivot === 0) pivot = 1e-300;
      if (pivot < 0) count++;
    }
    return count;
  };
  let low = 0;
  let high = 1000; // above every level asked for here (7th level of a unit box is about 242)
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (countBelow(mid) > level) high = mid;
    else low = mid;
  }
  return (low + high) / 2;
}

const boxLevel = (n: number, width: number) => eigenvalue(() => 0, 0, width, n - 1);
const oscillatorLevel = (n: number, omega: number) => {
  const reach = 10 / Math.sqrt(omega);
  return eigenvalue((x) => 0.5 * omega * omega * x * x, -reach, reach, n);
};

/** Standard deviation of a density given by unnormalized weights on [-reach, reach]. */
function spread(density: (u: number) => number, reach: number): number {
  const norm = integrate(density, -reach, reach);
  const mean = integrate((u) => u * density(u), -reach, reach) / norm;
  return Math.sqrt(integrate((u) => (u - mean) ** 2 * density(u), -reach, reach) / norm);
}

/** Momentum spread of the Gaussian whose position density has standard deviation sigma, by direct Fourier integral. */
function gaussianMomentumSpread(sigma: number): number {
  const psi = (x: number) => Math.exp(-(x * x) / (4 * sigma * sigma));
  // psi is even, so phi(k) is proportional to integral psi(x) cos(kx) dx
  const phi = (k: number) => integrate((x) => psi(x) * Math.cos(k * x), -12 * sigma, 12 * sigma, 600);
  const reach = 6 / sigma;
  const norm = integrate((k) => phi(k) ** 2, -reach, reach, 600);
  return Math.sqrt(integrate((k) => k * k * phi(k) ** 2, -reach, reach, 600) / norm);
}

type Matrix = number[][]; // 4x4 real form [[Re, -Im], [Im, Re]] of a 2x2 complex matrix

const multiply = (a: Matrix, b: Matrix): Matrix =>
  a.map((row) => b[0].map((_, j) => row.reduce((sum, value, k) => sum + value * b[k][j], 0)));

/** exp(-i t (x X + z Z)) = cos(rt) I - i sin(rt) (x X + z Z)/r, with r = |(x, z)|. */
function propagator(x: number, z: number, t: number): Matrix {
  const r = Math.hypot(x, z);
  const c = Math.cos(r * t);
  const s = Math.sin(r * t) / r;
  const re = [[c, 0], [0, c]];
  const im = [[-s * z, -s * x], [-s * x, s * z]];
  return [
    [...re[0], -im[0][0], -im[0][1]],
    [...re[1], -im[1][0], -im[1][1]],
    [...im[0], ...re[0]],
    [...im[1], ...re[1]],
  ];
}

/** Order p of the one-step error of a splitting with T = X, V = Z, from halving the step. */
function splittingOrder(split: (dt: number) => Matrix): number {
  const error = (dt: number) => {
    const exact = propagator(1, 1, dt);
    const approx = split(dt);
    return Math.hypot(...approx.flatMap((row, i) => row.map((value, j) => value - exact[i][j])));
  };
  return Math.log2(error(0.01) / error(0.005));
}

describe("oracle: wave-mechanics-1 numeric problems", () => {
  it("covers every numeric problem in the chunk", () => {
    const numeric = getAllProblems()
      .filter((p) => p.meta.problemType === "numeric" && CHUNK_LESSONS.includes(p.meta.lesson ?? ""))
      .map((p) => p.meta.slug)
      .sort();
    expect(numeric).toEqual([
      "group-velocity-calculation",
      "harmonic-ground-state-energy",
      "harmonic-level-spacing",
      "infinite-well-energy-level",
      "infinite-well-energy-ratio",
      "infinite-well-node-count",
      "mean-position-tophat",
      "momentum-width-from-position-width",
      "probability-in-subregion",
      "trotter-error-order",
      "uncertainty-product-gaussian",
      "variance-tophat",
      "wallheight-dt-product",
    ]);
  });

  it("group-velocity-calculation", () => {
    // v_g = d omega / dk at k0 = p0, omega = k^2 / (2m), central difference
    const omega = (k: number) => (k * k) / (2 * 2);
    expectStored("group-velocity-calculation", (omega(4 + 1e-5) - omega(4 - 1e-5)) / 2e-5);
  });

  it("harmonic-ground-state-energy", () => {
    // lowest eigenvalue of -(1/2) d2/dx2 + omega^2 x^2 / 2 on a grid, omega = 3
    expectStored("harmonic-ground-state-energy", oscillatorLevel(0, 3));
  });

  it("harmonic-level-spacing", () => {
    // E2 - E1 from the same grid Hamiltonian, omega = 2.5
    expectStored("harmonic-level-spacing", oscillatorLevel(2, 2.5) - oscillatorLevel(1, 2.5));
  });

  it("infinite-well-energy-level", () => {
    // second eigenvalue of -(1/2) d2/dx2 with psi = 0 at x = 0 and x = 6
    expectStored("infinite-well-energy-level", boxLevel(2, 6));
  });

  it("infinite-well-energy-ratio", () => {
    // E4 / E2 from the grid Hamiltonian; the width is arbitrary
    expectStored("infinite-well-energy-ratio", boxLevel(4, 1.7) / boxLevel(2, 1.7));
  });

  it("infinite-well-node-count", () => {
    // find the n whose sin(n pi x) changes sign 6 times inside (0, 1), then E_n / E_1
    const signChanges = (n: number) => {
      const samples = Array.from({ length: 999 }, (_, i) => Math.sin((n * Math.PI * (i + 0.5)) / 999));
      return samples.filter((value, i) => i > 0 && value * samples[i - 1] < 0).length;
    };
    const n = Array.from({ length: 20 }, (_, i) => i + 1).find((m) => signChanges(m) === 6)!;
    expectStoredCount("infinite-well-node-count", boxLevel(n, 1) / boxLevel(1, 1));
  });

  it("mean-position-tophat", () => {
    // <x> = integral x w dx / integral w dx for a constant weight w on [2, 8]
    expectStored("mean-position-tophat", integrate((x) => x, 2, 8) / integrate(() => 1, 2, 8));
  });

  it("momentum-width-from-position-width", () => {
    // standard deviation of |phi(k)|^2 for sigma = 1.5
    expectStored("momentum-width-from-position-width", gaussianMomentumSpread(1.5));
  });

  it("probability-in-subregion", () => {
    // normalize a constant psi on [0, 10], then integrate |psi|^2 over [2, 5]
    const amplitude = 1 / Math.sqrt(integrate(() => 1, 0, 10));
    expectStored("probability-in-subregion", integrate(() => amplitude ** 2, 2, 5));
  });

  it("trotter-error-order", () => {
    // one-step error of exp(-iZdt/2) exp(-iXdt) exp(-iZdt/2) against exp(-i(X+Z)dt) scales as dt^p
    const naive = (dt: number) => multiply(propagator(0, 1, dt), propagator(1, 0, dt));
    const symmetric = (dt: number) =>
      multiply(multiply(propagator(0, 1, dt / 2), propagator(1, 0, dt)), propagator(0, 1, dt / 2));
    expect(splittingOrder(naive)).toBeCloseTo(2, 2);
    expectStoredCount("trotter-error-order", splittingOrder(symmetric));
  });

  it("uncertainty-product-gaussian", () => {
    // Delta x from |psi|^2 and Delta p from |phi|^2, each integrated, sigma = 2
    const deltaX = spread((x) => Math.exp(-(x * x) / (2 * 2 * 2)), 24);
    expectStored("uncertainty-product-gaussian", deltaX * gaussianMomentumSpread(2));
  });

  it("variance-tophat", () => {
    // Delta x of a uniform density of width 6, placed away from the origin: <x^2> - <x>^2 on [2, 8]
    const norm = integrate(() => 1, 2, 8);
    const mean = integrate((x) => x, 2, 8) / norm;
    const meanSquare = integrate((x) => x * x, 2, 8) / norm;
    expectStored("variance-tophat", Math.sqrt(meanSquare - mean * mean));
  });

  it("wallheight-dt-product", () => {
    // V0 * dt read off the simulator preset the prompt describes: max V(x) times its time step
    for (const id of ["infinite-well-ground", "infinite-well-excited"] as const) {
      const preset = getPreset(id);
      const setup = preset.build(defaultParamValues(preset));
      expect(Math.max(...setup.potential)).toBe(200);
      expect(setup.dt).toBe(0.0002);
      expectStored("wallheight-dt-product", Math.max(...setup.potential) * setup.dt);
    }
  });
});
