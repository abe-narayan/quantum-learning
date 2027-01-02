import { firstOrderTransitionProbability } from "@/lib/quantum/approximationMethods";
import type { NumericProblem } from "@/lib/problems/types";

const value = firstOrderTransitionProbability(0.01, 1, 3);

export const transitionProbabilityWeakCoupling: NumericProblem = {
  meta: {
    slug: "transition-probability-weak-coupling",
    title: "Transition Probability for V=0.01, ω=1, t=3",
    course: "approximation-methods",
    lesson: "quantum-mechanics/approximation-methods/time-dependent-perturbation-theory",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["time-dependent-perturbation-theory"],
    prerequisites: ["quantum-mechanics/approximation-methods/time-dependent-perturbation-theory"],
  },
  question: {
    type: "numeric",
    prompt: "Using $P(t) = 4|V|^{2}\\sin^{2}(\\omega t/2)/\\omega^{2}$ with $V = 0.01$, $\\omega = 1$, $t = 3$, what is the first-order transition probability?",
    inputHint: "as a small decimal, to 6 decimal places",
  },
  answer: {
    type: "numeric",
    value,
    // Leaving the sine unsquared gives 0.000399 against 0.000398, so the
    // tolerance has to be finer than the sixth decimal place.
    tolerance: 0.0000005,
    incorrectFeedback: "Compute $4(0.01)^{2}\\sin^{2}(1.5)/1^{2}$ directly.",
    nearMisses: [
      { value: 4 * 0.0001 * Math.sin(1.5), tolerance: 0.0000003, feedback: "The sine has to be squared. Because sin(1.5) is close to 1, leaving it unsquared changes only the sixth decimal place." },
      { value: 4 * 0.0001 * Math.sin(3), tolerance: 0.000005, feedback: "The sine's argument is $\\omega t/2 = 1.5$, not $\\omega t = 3$, and it is squared before multiplying." },
      { value: 0.0001, tolerance: 0.000005, feedback: "$|V|^{2}$ alone is $10^{-4}$. The formula carries a factor of 4 in front." },
    ],
  },
  hints: [
    { text: "The argument of the sine is $\\omega t/2$, which is 1.5 radians here, not 3." },
    { text: "$\\sin(1.5\\text{ rad}) \\approx 0.9975$, so $\\sin^2$ of it is very close to 1: the whole answer is set by the $4|V|^{2}/\\omega^{2}$ prefactor." },
    { text: "Evaluate $4|V|^{2}/\\omega^{2}$ and scale it by that $\\sin^2$ factor. The result should match the lesson's worked-example table entry for $V = 0.01$, $t = 3$." },
  ],
  solution: {
    steps: [{ description: "$P(3) = 4(0.01)^{2}\\sin^{2}(1.5)/1^{2} \\approx 4(0.0001)(0.995) \\approx 0.000398$." }],
    finalAnswer: "≈0.000398",
  },
  explanation: {
    correctIdea: "With $V$ much smaller than $\\omega$ the probability stays small, at most $4V^{2}/\\omega^{2}$, and first order agrees closely with the exact two-level result here.",
    whyCorrect: "Evaluating $4(0.01)^{2}\\sin^{2}(1.5)/1^{2}$ gives 0.000398.",
    whyWrong: ["Using $\\sin(\\omega t)$ in place of $\\sin(\\omega t/2)$ gives a very different number. Forgetting to square the sine is easier to miss here: since sin(1.5) is close to 1, it gives 0.000399 instead of 0.000398."],
  },
};
