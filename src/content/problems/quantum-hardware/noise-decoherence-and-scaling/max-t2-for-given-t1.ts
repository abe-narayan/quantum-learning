import type { NumericProblem } from "@/lib/problems/types";

const T1 = 80;
const value = 2 * T1;

export const maxT2ForGivenT1: NumericProblem = {
  meta: {
    slug: "max-t2-for-given-t1",
    title: "The Maximum Possible T₂ for T₁=80μs",
    course: "noise-decoherence-and-scaling",
    lesson: "quantum-hardware/noise-decoherence-and-scaling/t1-and-t2-decoherence",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["t1-t2"],
    prerequisites: ["quantum-hardware/noise-decoherence-and-scaling/t1-and-t2-decoherence"],
  },
  question: {
    type: "numeric",
    prompt: "When population and coherence both decay exponentially (Markovian noise), $T_{2} \\le 2T_{1}$. What is then the maximum possible $T_{2}$ (in μs) for a device with $T_{1}$ = 80 μs?",
    inputHint: "in μs",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 1,
    incorrectFeedback: "The maximum comes from saturating the bound: double $T_{1}$. If you answered $T_{1}$ itself, you dropped the factor of two: relaxation destroys coherence at only half the rate it destroys population.",
    nearMisses: [
      { value: 80, feedback: "80 μs is $T_{1}$ itself. The bound permits $T_{2}$ to reach twice that, when pure dephasing is entirely absent." },
      { value: 40, feedback: "40 μs halves $T_{1}$. The bound runs the other way: $T_{2} \\le 2T_{1}$, so the extreme case is above $T_{1}$, not below." },
    ],
  },
  hints: [
    { text: "The bound is $T_{2} \\le 2T_{1}$, and the question asks for the extreme case, where the bound is saturated with equality." },
    { text: "Check your result against $T_{1}$: the bound lets $T_{2}$ reach beyond $T_{1}$, so the maximum should be larger than the $T_{1}$ you were given." },
  ],
  solution: {
    steps: [{ description: "$T_{2,\\max}$ = 2 × 80 μs = 160 μs." }],
    finalAnswer: "160 μs",
  },
  explanation: {
    correctIdea: "The bound $T_{2} \\le 2T_{1}$ applied to the worked example's device, where $T_{1}$ = 80 μs caps $T_{2}$ at 160 μs.",
    whyCorrect: "Energy relaxation destroys phase coherence at half the rate it destroys population, so relaxation on its own already caps $T_{2}$ at $2T_{1}$. Any pure dephasing on top only lowers it, which makes 160 μs a ceiling rather than a prediction.",
    whyWrong: ["Answering $T_{1}$ itself (80) or an unrelated value confuses the bound's factor of 2, which comes from coherence decaying at half the rate of the population under relaxation."],
  },
};
