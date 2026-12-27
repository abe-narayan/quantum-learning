import { decayProbabilityForTimestep } from "@/lib/quantum/openSystems";
import type { NumericProblem } from "@/lib/problems/types";

const value = decayProbabilityForTimestep(100, 1);

export const gammaFor100UsT1: NumericProblem = {
  meta: {
    slug: "gamma-for-100us-t1",
    title: "Per-Step Damping Probability for T₁=100μs, dt=1μs",
    course: "noise-decoherence-and-scaling",
    lesson: "quantum-hardware/noise-decoherence-and-scaling/t1-and-t2-decoherence",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["t1-t2"],
    prerequisites: ["quantum-hardware/noise-decoherence-and-scaling/t1-and-t2-decoherence"],
  },
  question: {
    type: "numeric",
    prompt: "For $T_{1}$ = 100 μs and a timestep dt = 1 μs, what is the per-step damping probability $\\gamma=1-e^{-dt/T_1}$?",
    inputHint: "as a decimal, to 5 decimal places",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.00003,
    incorrectFeedback: "If your number came out near 0.99, you computed the survival probability $e^{-dt/T_1}$ rather than the decay probability, which is 1 minus that. Otherwise, check the exponent: it is $-dt/T_{1} = -1/100$.",
    nearMisses: [
      { value: Math.exp(-0.01), tolerance: 0.0002, feedback: "That is the survival probability. The decay probability is what is left over: 1 minus it." },
      {
        value: 0.01,
        tolerance: 0.00002,
        feedback:
          "0.01 is $dt/T_{1}$, the first-order approximation to $1 - e^{-dt/T_1}$. It is close, but the exponential form is what the channel actually uses, and it sits slightly below the ratio.",
      },
    ],
  },
  hints: [
    { text: "$\\gamma$ is the probability that the qubit decays during one timestep, which is one minus its survival probability over that step." },
    { text: "$\\gamma = 1 - e^{-dt/T_1}$. With dt = 1 μs and $T_{1}$ = 100 μs, the exponent is -1/100." },
    { text: "Evaluate $1 - e^{-1/100}$. Useful check: for a small exponent $x$, $1 - e^{-x}$ is just under $x$, so your answer should land slightly below the ratio $dt/T_{1}$." },
  ],
  solution: {
    steps: [
      { description: "$dt/T_{1} = 1/100 = 0.01$." },
      { description: "$\\gamma = 1 - e^{-0.01} \\approx 1 - 0.990050 = 0.009950$." },
    ],
    finalAnswer: "≈0.00995",
  },
  explanation: {
    correctIdea: "This is a small per-step probability, as expected when the timestep is much shorter than $T_{1}$: most steps leave the qubit unchanged, with only a small chance of decay each step.",
    whyCorrect: "Survival over one step is $e^{-dt/T_1}$, so the damping probability is its complement. With $dt/T_{1} = 0.01$ the exponential is nearly linear, which is why $\\gamma$ comes out at 0.00995 rather than exactly 0.01.",
    whyWrong: ["Computing $dt/T_{1}$ directly as the answer (0.01) instead of $1-e^{-dt/T_1}$ misses the exponential form of the formula."],
  },
};
