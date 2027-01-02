import type { NumericProblem } from "@/lib/problems/types";

const p = 0.999;
const N = 500;
const value = Math.pow(p, N);

export const successProbability500Gates: NumericProblem = {
  meta: {
    slug: "success-probability-500-gates",
    title: "Success Probability for 500 Gates at 99.9% Fidelity",
    course: "noise-decoherence-and-scaling",
    lesson: "quantum-hardware/noise-decoherence-and-scaling/scaling-challenges",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["scaling"],
    prerequisites: ["quantum-hardware/noise-decoherence-and-scaling/scaling-challenges"],
  },
  question: {
    type: "numeric",
    prompt: "What is the overall success probability for 500 sequential gates at 99.9% per-gate fidelity, if each gate fails independently?",
    inputHint: "as a decimal (0 to 1)",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "Raise the per-gate fidelity to the power of the gate count. Multiplying the error rate by the count and subtracting from one is only a linear approximation, and at this depth it noticeably misestimates the survival.",
    nearMisses: [
      { value: 0.5, tolerance: 0.005, feedback: "0.5 comes from $1 - N(1-p)$, the linear estimate. It undercounts survival because the compounding is multiplicative, not additive." },
      { value: 0.905, tolerance: 0.005, feedback: "0.905 is $0.999^{100}$, the success probability after 100 gates. This circuit has 500." },
      { value: 0.368, tolerance: 0.005, feedback: "0.368 is $0.999^{1000}$, the success probability after 1000 gates. This circuit has 500." },
    ],
  },
  hints: [
    { text: "$0.999^{500} = \\exp(500 \\times \\ln 0.999)$." },
    { text: "$\\ln(0.999) \\approx -0.0010005$, so the exponent is ≈ -0.50." },
    { text: "Raise $e$ to that exponent. Check: the result must be below 1 and above $1 - 500 \\times 0.001$, the estimate that just adds the failures." },
  ],
  solution: {
    steps: [
      { description: "Independent gate successes multiply, so the success probability is $p^N = 0.999^{500}$." },
      { description: "$500 \\times \\ln 0.999 \\approx 500 \\times (-0.0010005) \\approx -0.50025$, and $e^{-0.50025} \\approx 0.606$, about 60.6%." },
    ],
    finalAnswer: "≈0.606 (60.6%)",
  },
  explanation: {
    correctIdea: "Each gate keeps 99.9% of the successful runs left by the gates before it, so success falls exponentially with depth.",
    whyCorrect: "Overall success requires every gate to succeed, and independent events multiply, so the probability is $p^N$.",
    whyWrong: ["Subtracting $500 \\times 0.001$ from 1 gives 0.5. It treats the losses as adding, when each gate can only spoil runs that are still successful."],
  },
};
