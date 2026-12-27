import { exactTwoLevelTransitionProbability } from "@/lib/quantum/approximationMethods";
import type { NumericProblem } from "@/lib/problems/types";

const omega = 2 * Math.PI * 25e6;
const tPi = Math.PI / (2 * omega);
const value = tPi * 1e9; // nanoseconds

// Cross-check: the exact two-level Rabi model should give essentially
// full population transfer (P1≈1) at this pulse duration.
const p1AtTPi = exactTwoLevelTransitionProbability(0, 0, omega, tPi, 2000);
if (Math.abs(p1AtTPi - 1) > 1e-6) {
  throw new Error(`pi-pulse-duration-25mhz: expected P1≈1 at t_π, got ${p1AtTPi}`);
}

export const piPulseDuration25Mhz: NumericProblem = {
  meta: {
    slug: "pi-pulse-duration-25mhz",
    title: "π-Pulse Duration at Ω=2π×25 MHz",
    course: "physical-qubit-platforms",
    lesson: "quantum-hardware/physical-qubit-platforms/superconducting-qubits",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["superconducting-qubits", "rabi"],
    prerequisites: ["quantum-hardware/physical-qubit-platforms/superconducting-qubits"],
  },
  question: {
    type: "numeric",
    prompt: "With the resonant Rabi convention $P_1(t)=\\sin^2(\\Omega t)$, the $\\pi$-pulse time is $t_\\pi=\\pi/(2\\Omega)$. What is $t_\\pi$ (in nanoseconds) for $\\Omega = 2\\pi\\times 25$ MHz?",
    inputHint: "in nanoseconds",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.1,
    incorrectFeedback: "Check the factor of 2 in the denominator: using $\\pi/\\Omega$ instead of $\\pi/(2\\Omega)$ doubles the answer. Then check units: the formula gives seconds, and the question asks for nanoseconds.",
    nearMisses: [
      { value: 20, tolerance: 0.1, feedback: "20 ns is $t = \\pi/\\Omega$, missing the factor of 2 in the denominator." },
      { value: 40, tolerance: 0.2, feedback: "40 ns is 1/(25 MHz), the period of the frequency quoted inside $\\Omega$ rather than a pulse duration. With $t_\\pi=\\pi/(2\\Omega)$ the $\\pi$-pulse takes a quarter of it." },
    ],
  },
  hints: [
    { text: "You are handed both the formula and $\\Omega$, quoted as $2\\pi$ times a frequency in MHz. The plan: substitute, cancel the $2\\pi$ factors, and only then handle the unit conversion to nanoseconds." },
    { text: "$t_\\pi = \\pi/(2\\Omega)$. With $\\Omega = 2\\pi\\times 25$ MHz, the $\\pi$ in the numerator cancels against the $2\\pi$ inside $\\Omega$, leaving $t_\\pi = 1/(4\\times 25\\ \\text{MHz})$." },
    { text: "Evaluate 1/(4×25 MHz) = 1/(100 MHz), then express that time in nanoseconds." },
  ],
  solution: {
    steps: [{ description: "$t_\\pi = \\pi/(2\\times 2\\pi\\times 25\\times 10^6) = 1/(4\\times 25\\times 10^6) = 10^{-8}$ $s = 10$ ns." }],
    finalAnswer: "10 ns",
  },
  explanation: {
    correctIdea: "A 25 MHz drive gives a 10 ns $\\pi$-pulse, a realistic superconducting-qubit gate time that follows from the Rabi model alone.",
    whyCorrect: "Substituting $t_\\pi$ into $P_1(t)=\\sin^2(\\Omega t)$ gives $\\sin^{2}(\\pi/2) = 1$, a full transfer to $|1\\rangle$.",
    whyWrong: ["Forgetting the factor of 2 in the denominator (using $t = \\pi/\\Omega$ instead of $\\pi/(2\\Omega)$) would double the correct answer."],
  },
};
