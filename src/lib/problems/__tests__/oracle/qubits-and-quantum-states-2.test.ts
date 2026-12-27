// Independent oracle for the numeric problems of chunk qubits-and-quantum-states-2.
// Nothing from src/lib/quantum is imported: the problems build their answers with
// that engine, so reusing it here would prove nothing.
import { describe, expect, it } from "vitest";
import { getProblem, getProblemsForLesson } from "@/lib/problems/registry";
import { validateAnswer } from "@/lib/problems/validators";
import type { NumericProblem } from "@/lib/problems/types";

// Complex number [re, im].
type C = [number, number];
type Ket = [C, C];
type Gate = [[C, C], [C, C]];

const R = Math.SQRT1_2;
const mul = ([a, b]: C, [c, d]: C): C => [a * c - b * d, a * d + b * c];
const add = ([a, b]: C, [c, d]: C): C => [a + c, b + d];
const abs2 = ([a, b]: C) => a * a + b * b;
const phase = (angle: number): C => [Math.cos(angle), Math.sin(angle)];
const apply = (g: Gate, k: Ket): Ket => [
  add(mul(g[0][0], k[0]), mul(g[0][1], k[1])),
  add(mul(g[1][0], k[0]), mul(g[1][1], k[1])),
];
/** <Z> = |alpha|^2 - |beta|^2 */
const blochZ = (k: Ket) => abs2(k[0]) - abs2(k[1]);
/** <X> = <psi|X|psi> = 2 Re(conj(alpha) beta) */
const blochX = (k: Ket) => 2 * mul([k[0][0], -k[0][1]], k[1])[0];

const plus: Ket = [[R, 0], [R, 0]];

function expectStoredAnswer(slug: string, expected: number) {
  const problem = getProblem(slug) as NumericProblem | undefined;
  expect(problem, slug).toBeDefined();
  expect(problem!.answer.type).toBe("numeric");
  expect(Math.abs(problem!.answer.value - expected)).toBeLessThanOrEqual(problem!.answer.tolerance);
}

const COVERED = [
  "biased-qubit-p1",
  "bloch-x-coordinate-calculation",
  "bloch-z-after-s-on-plus",
  "constructive-interference-amplitude-sum",
  "plus-state-measurement-probability",
  "theta-preserved-under-rz",
];

describe("oracle: qubits-and-quantum-states-2 numeric problems", () => {
  it("covers every numeric problem attached to the chunk's lessons", () => {
    const lessons = [
      "quantum-gates",
      "quantum-states-and-state-vectors",
      "single-qubit-rotations",
      "the-bloch-sphere",
      "what-is-a-qubit",
    ];
    const slugs = lessons
      .flatMap((l) => getProblemsForLesson(`quantum-computing/qubits-and-quantum-states/${l}`))
      .filter((p) => p.meta.problemType === "numeric")
      .map((p) => p.meta.slug)
      .sort();
    expect(slugs).toEqual(COVERED);
  });

  it("biased-qubit-p1", () => {
    // P(1) = 1 - |0.28|^2, which normalization makes equal to |0.96 i|^2
    expect(abs2([0.28, 0]) + abs2([0, 0.96])).toBeCloseTo(1, 12);
    expectStoredAnswer("biased-qubit-p1", 1 - abs2([0.28, 0]));
  });

  it("why-t-eight-returns-exactly: a full turn alone is not graded correct", () => {
    // Rz(2 pi) = -I is also a full turn, so the Bloch picture cannot settle the factor.
    const problem = getProblem("why-t-eight-returns-exactly")!;
    const fullTurnOnly =
      "T is an eighth turn, eight of them are a full turn, so it comes back with no phase left over.";
    const tracksFactor = "T multiplies the |1> amplitude by e^(i pi/4), and eight times that is e^(2 pi i) = 1.";
    expect(validateAnswer(problem, fullTurnOnly).status).not.toBe("correct");
    expect(validateAnswer(problem, `${tracksFactor} Each step is an eighth turn, eight times.`).status).toBe("correct");
  });

  it("bloch-x-coordinate-calculation", () => {
    // x = <X> on cos(theta/2)|0> + e^{i phi} sin(theta/2)|1>, theta = 120 deg, phi = 60 deg
    const theta = (2 * Math.PI) / 3;
    const ket: Ket = [
      [Math.cos(theta / 2), 0],
      mul(phase(Math.PI / 3), [Math.sin(theta / 2), 0]),
    ];
    expectStoredAnswer("bloch-x-coordinate-calculation", blochX(ket));
  });

  it("bloch-z-after-s-on-plus", () => {
    // z = |alpha|^2 - |beta|^2 of diag(1, i)|+>
    const S: Gate = [[[1, 0], [0, 0]], [[0, 0], [0, 1]]];
    expectStoredAnswer("bloch-z-after-s-on-plus", blochZ(apply(S, plus)));
  });

  it("constructive-interference-amplitude-sum", () => {
    // <0|H|+> = sum over k of H[0][k] <k|+> = 1/2 + 1/2; square the sum
    const paths: C[] = [mul([R, 0], plus[0]), mul([R, 0], plus[1])];
    expectStoredAnswer("constructive-interference-amplitude-sum", abs2(add(paths[0], paths[1])));
  });

  it("plus-state-measurement-probability", () => {
    // P(1) = |1/sqrt2|^2
    expectStoredAnswer("plus-state-measurement-probability", abs2(plus[1]));
  });

  it("theta-preserved-under-rz", () => {
    // theta = acos(<Z>) of diag(e^{-i 0.65}, e^{i 0.65})|+>
    const Rz: Gate = [[phase(-0.65), [0, 0]], [[0, 0], phase(0.65)]];
    expectStoredAnswer("theta-preserved-under-rz", Math.acos(blochZ(apply(Rz, plus))));
  });
});
