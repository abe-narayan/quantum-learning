import { Complex } from "@/lib/quantum/complex";
import { phaseGate } from "@/lib/quantum/gates";
import { phaseEstimation } from "@/lib/quantum/qft";
import type { NumericProblem } from "@/lib/problems/types";

const u = phaseGate((2 * Math.PI * 1) / 4); // phase 1/4
const result = phaseEstimation(u, [Complex.ZERO, Complex.ONE], 2);
// precision=01 (1), eigen qubit=1 -> full index 0b011 = 3
const value = result.probabilities()[0b011];

export const phaseEstimationQuarterPhase: NumericProblem = {
  meta: {
    slug: "phase-estimation-quarter-phase",
    title: "Phase Estimation for φ=1/4 with 2 Precision Qubits",
    course: "quantum-algorithms-i",
    lesson: "quantum-computing/quantum-algorithms-i/quantum-phase-estimation",
    difficulty: "advanced",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["phase-estimation"],
    prerequisites: ["quantum-computing/quantum-algorithms-i/quantum-phase-estimation"],
  },
  question: {
    type: "numeric",
    prompt: "Using 2 precision qubits to estimate $\\varphi = 1/4$ (a phase gate with $\\theta = 2\\pi/4$), what is the probability of measuring the correct outcome (precision register = 01, eigen qubit = 1)?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.005,
    incorrectFeedback: "Check whether this phase can be written exactly with two binary places. Then write the amplitude of the precision outcome $01$ as a sum over the four values of the precision register, and look at what each term in that sum is.",
    nearMisses: [
      { value: 0.25, feedback: "0.25 is $1/2^t$, the probability of any one outcome while the precision register is still uniform. The inverse Fourier transform comes next and makes those branches interfere, so apply it before reading off a probability." },
      { value: 0.5, feedback: "A half would mean the other half of the probability goes to other outcomes. Check whether $\\varphi\\cdot 2^t$ is a whole number here, and what that does to the terms in the amplitude of the outcome asked about." },
      { value: 0.405, tolerance: 0.02, feedback: "About 0.405 is the familiar $4/\\pi^2$ worst-case bound for a phase that is not exactly representable. This $\\varphi$ is exactly representable, so the bound is not the binding constraint." },
    ],
  },
  hints: [
    { text: "First ask whether this phase is one the precision register can represent exactly. That single question decides whether the answer is a certainty or something smaller." },
    { text: "With $t = 2$ precision qubits, the amplitude of precision outcome $m$ after the inverse Fourier transform is $\\frac14\\sum_{k=0}^{3} e^{2\\pi ik(\\varphi - m/4)}$. The outcome $01$ is $m = 1$." },
    { text: "Put $\\varphi = 1/4$ and $m = 1$ into the sum, work out each of the four terms, add them, and square the magnitude of the result." },
  ],
  solution: {
    steps: [{ description: "$\\varphi = 1/4$ is exactly representable in 2 bits. The amplitude of outcome $01$ ($m = 1$) is $\\frac14\\sum_{k=0}^{3} e^{2\\pi ik(1/4 - 1/4)} = \\frac14(1+1+1+1) = 1$, and the eigen qubit stays in $|1\\rangle$, so $P = 1$." }],
    finalAnswer: "$P = 1.0$",
  },
  explanation: {
    correctIdea: "Whenever $\\varphi\\cdot 2^t$ is an integer for $t$ precision qubits, phase estimation recovers $\\varphi$ exactly, with no approximation involved.",
    whyCorrect: "Here $\\varphi\\cdot 2^t = 1$, so the four branches arrive in phase at the outcome $01$ and cancel at each of the other three.",
    whyWrong: ["Expecting anything less than certainty here misses that this specific phase is exactly representable, unlike a generic irrational phase."],
  },
};
