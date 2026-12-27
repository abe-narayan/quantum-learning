// Independent recomputation of every numeric problem in the chunk
// "classical-to-quantum-2". Plain arithmetic and explicit 2x2 or 5x5 matrices
// only; nothing here uses the quantum engine or helpers behind the problems.
import { describe, expect, it } from "vitest";
import { getAllProblems, getProblem } from "../../registry";

type C = [number, number];

const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const conj = (a: C): C => [a[0], -a[1]];
const abs2 = (a: C) => mul(a, conj(a))[0];
const expi = (t: number): C => [Math.cos(t), Math.sin(t)];
/** <a|b> = sum_i conj(a_i) b_i */
const inner = (a: C[], b: C[]): C => a.reduce<C>((sum, x, i) => add(sum, mul(conj(x), b[i])), [0, 0]);

const r = Math.SQRT1_2;
const plus: C[] = [[r, 0], [r, 0]];
/** (|0> + e^{i phi}|1>)/sqrt 2 */
const equator = (phi: number): C[] => [[r, 0], mul([r, 0], expi(phi))];
/** two-level state cos(t)|e+> + sin(t)|e-> */
const tilted = (t: number): C[] => [[Math.cos(t), 0], [Math.sin(t), 0]];

/** n-th basis vector of a d-level Fock truncation */
const fock = (n: number, d: number) => Array.from({ length: d }, (_, i) => (i === n ? 1 : 0));
/** Lowering matrix built from its defining elements <m|a|n> = sqrt(n) delta_{m,n-1} */
const lowering = (d: number) =>
  Array.from({ length: d }, (_, m) => Array.from({ length: d }, (_, n) => (m === n - 1 ? Math.sqrt(n) : 0)));

const recomputed: Record<string, () => number> = {
  // P(+) = |<+|psi>|^2 at phi = pi/3
  "cross-basis-probability": () => abs2(inner(plus, equator(Math.PI / 3))),
  // P(+) = |<+|psi>|^2 at phi = pi
  "fully-destructive-cross-basis": () => abs2(inner(plus, equator(Math.PI))),
  // E_n = <n| hw (a†a + aa†)/2 |n> = hw (|a|n>|^2 + |a†|n>|^2)/2, hw = 3, n = 3, in 5 levels
  "harmonic-oscillator-energy-level": () => {
    const a = lowering(5);
    const down = a.map((row) => row[3]); // a|3>
    const up = a[3]; // a†|3> is row 3 of the real matrix a
    const norm2 = (v: number[]) => v.reduce((s, x) => s + x * x, 0);
    return (3 * (norm2(down) + norm2(up))) / 2;
  },
  // c = <3|a|4>
  "ladder-lowering-coefficient": () => {
    const out = lowering(5).map((row) => row.reduce((s, x, j) => s + x * fock(4, 5)[j], 0));
    return out[3];
  },
  // smallest theta/pi in (0, pi) with |0.4 + 0.4 e^{i theta}|^2 = 0.4^2 + 0.4^2, by bisection
  "phase-for-equal-predictions": () => {
    const gap = (t: number) => abs2(add([0.4, 0], mul([0.4, 0], expi(t)))) - (0.4 ** 2 + 0.4 ** 2);
    let lo = 1e-6;
    let hi = Math.PI - 1e-6;
    for (let k = 0; k < 60; k++) {
      const mid = (lo + hi) / 2;
      if (gap(mid) > 0) lo = mid;
      else hi = mid;
    }
    return lo / Math.PI;
  },
  // <A> = <psi| diag(1, -1) |psi> at theta = pi/3
  "postulate-expectation-value": () => {
    const psi = tilted(Math.PI / 3);
    return inner(psi, [psi[0], mul([-1, 0], psi[1])])[0];
  },
  // P(+1) = |<e+|psi>|^2 at theta = pi/3
  "postulate-probability-calculation": () => abs2(inner([[1, 0], [0, 0]], tilted(Math.PI / 3))),
  // H = (hw/2) diag(1, -1): psi(t) = (e^{-i wt/2}, e^{+i wt/2})/sqrt 2, P = |<+|psi(t)>|^2 at wt = pi/3
  "rabi-probability-at-time": () => {
    const wt = Math.PI / 3;
    return abs2(inner(plus, [mul([r, 0], expi(-wt / 2)), mul([r, 0], expi(wt / 2))]));
  },
};

const LESSONS = [
  "superposition-interference-and-phase",
  "the-postulates-of-quantum-mechanics",
  "the-quantum-harmonic-oscillator",
  "time-evolution-and-the-schrodinger-equation",
  "why-complex-amplitudes",
].map((name) => `quantum-mechanics/classical-to-quantum/${name}`);

describe("oracle: classical-to-quantum-2", () => {
  it("covers every numeric problem of the chunk's lessons", () => {
    const numeric = getAllProblems()
      .filter((p) => p.question.type === "numeric" && LESSONS.includes(p.meta.lesson ?? ""))
      .map((p) => p.meta.slug);
    expect(numeric.sort()).toEqual(Object.keys(recomputed).sort());
  });

  it.each(Object.entries(recomputed))("%s matches the stored answer within its tolerance", (slug, compute) => {
    const problem = getProblem(slug);
    expect(problem?.answer.type).toBe("numeric");
    if (problem?.answer.type !== "numeric") return;
    expect(Math.abs(compute() - problem.answer.value)).toBeLessThanOrEqual(problem.answer.tolerance);
  });
});
