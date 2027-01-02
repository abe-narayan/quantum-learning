import { exactTwoLevelTransitionProbability } from "@/lib/quantum/approximationMethods";
import type { NumericProblem } from "@/lib/problems/types";

const omega = 2 * Math.PI * 20e6;
const theta = Math.PI / 2;
const t = theta / (2 * omega);
const value = t * 1e9; // nanoseconds

const p1 = exactTwoLevelTransitionProbability(0, 0, omega, t, 2000);
if (Math.abs(p1 - Math.sin(theta / 2) ** 2) > 1e-6) {
  throw new Error(`pulse-duration-for-pi-over-2: mismatch, got P1=${p1}`);
}

export const pulseDurationForPiOver2: NumericProblem = {
  meta: {
    slug: "pulse-duration-for-pi-over-2",
    title: "Pulse Duration for a θ=π/2 Rotation",
    course: "control-and-readout",
    lesson: "quantum-hardware/control-and-readout/control-electronics",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["control-electronics", "rabi"],
    prerequisites: ["quantum-hardware/control-and-readout/control-electronics"],
  },
  question: {
    type: "numeric",
    prompt: "Using $t = \\theta/(2\\Omega)$, what pulse duration (in ns) implements a $\\theta = \\pi/2$ rotation at $\\Omega = 2\\pi\\times 20$ MHz?",
    inputHint: "in nanoseconds",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.05,
    incorrectFeedback: "Two checks: keep the factor of 2 in the denominator (dropping it doubles the answer), and convert the result from seconds to nanoseconds at the end.",
    nearMisses: [
      { value: 12.5, tolerance: 0.1, feedback: "12.5 ns is $t = \\theta/\\Omega$, dropping the factor of 2 in the denominator. It is also the full $\\pi$-pulse duration at this $\\Omega$." },
      { value: 3.125, tolerance: 0.05, feedback: "That halves the answer once too often. $\\theta = \\pi/2$ is already the half rotation; the formula $t = \\theta/(2\\Omega)$ handles the rest." },
    ],
  },
  hints: [
    { text: "Everything is substitution once the pieces are lined up: the rotation angle $\\theta$, the Rabi frequency $\\Omega$, and a unit conversion at the end. Keep rad/s and Hz distinct as you go." },
    { text: "$t = \\theta/(2\\Omega) = (\\pi/2)/(2\\times 2\\pi\\times 20\\times 10^{6})$." },
    { text: "Simplify: the $\\pi$ factors cancel. Keep the powers of ten together, and convert seconds to nanoseconds at the end." },
  ],
  solution: {
    steps: [{ description: "$t = (\\pi/2)/(2\\times 2\\pi\\times 20\\times 10^{6}) = 1/(160\\times 10^{6})$ s $= 6.25$ ns." }],
    finalAnswer: "6.25 ns",
  },
  explanation: {
    correctIdea: "This is exactly half the duration of a full $\\pi$ rotation at the same $\\Omega$, a direct application of the linear relationship between $\\theta$ and $t$.",
    whyCorrect: "Substituting this duration into the exact two-level solution gives $P_{1} = \\sin^{2}(\\pi/4) = 0.5$, matching the expected half-population-transfer for a $\\pi/2$ rotation.",
    whyWrong: ["Using $t = \\theta/\\Omega$ instead of $t = \\theta/(2\\Omega)$ (forgetting the factor of 2) would double the correct answer to 12.5 ns."],
  },
};
