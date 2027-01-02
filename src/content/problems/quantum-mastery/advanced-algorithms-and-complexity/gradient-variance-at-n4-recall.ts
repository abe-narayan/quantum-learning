import type { NumericProblem } from "@/lib/problems/types";

/** The lesson's measured variance at n=4, the one datum the reader is handed. */
const measuredAtFour = 2.707e-2;
/** Two more qubits under the O(2^-n) law: one factor of 1/2 per added qubit. */
const value = measuredAtFour / 4;

export const gradientVarianceAtN4Recall: NumericProblem = {
  meta: {
    slug: "gradient-variance-at-n4-recall",
    title: "Extrapolating Gradient Variance from n=4 to n=6",
    course: "advanced-algorithms-and-complexity",
    lesson: "quantum-mastery/advanced-algorithms-and-complexity/barren-plateaus-and-variational-trainability",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["barren-plateaus", "vqe"],
    prerequisites: ["quantum-mastery/advanced-algorithms-and-complexity/barren-plateaus-and-variational-trainability"],
  },
  question: {
    type: "numeric",
    prompt:
      "The barren-plateau result says the gradient variance of a deep hardware-efficient ansatz with a global cost falls as $O(2^{-n})$ in the qubit count $n$. A measurement with 4n layers and 300 random parameter draws found Var ≈ $2.707\\times 10^{-2}$ at $n = 4$. Taking the scaling law at face value, as Var ∝ $2^{-n}$, what variance does it predict at $n = 6$? (The same measurement at $n = 6$ gives $7.557\\times 10^{-3}$, for comparison.)",
    inputHint: "as a decimal, to about three significant figures",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.02,
    toleranceType: "relative",
    incorrectFeedback:
      "Read as Var ∝ $2^{-n}$, the law fixes a ratio, not a value: each added qubit multiplies the variance by the same constant factor, so going from $n = 4$ to $n = 6$ applies that factor twice. Write the ratio Var(6)/Var(4) that $2^{-n}$ implies, then multiply the measured number by it.",
    nearMisses: [
      {
        value: measuredAtFour,
        tolerance: 0.02,
        feedback:
          "That is the $n = 4$ number carried across unchanged. The scaling law is the whole content of the question: two more qubits cannot leave the variance where it was, or there would be no plateau to worry about.",
      },
      {
        value: value * 2,
        tolerance: 0.02,
        feedback:
          "One factor of 1/2 has been applied where two are needed. $2^{-n}$ halves per qubit, and $n$ moved by two, so the measured value is divided by $2^2$ rather than by 2.",
      },
      {
        value: value / 2,
        tolerance: 0.02,
        feedback:
          "One factor of 1/2 too many. Count the qubits added: n goes 4 to 6, which is two steps, not three.",
      },
    ],
  },
  hints: [
    {
      text: "On its own, $O(2^{-n})$ is only an upper bound up to a constant. Taking it at face value here means reading it as Var ∝ $2^{-n}$, which fixes the ratio between two values of $n$ without fixing either value. Ask what that ratio is.",
    },
    {
      text: "Write $\\operatorname{Var}(n) = C\\cdot 2^{-n}$ with $C$ unknown. Form Var(6)/Var(4) and notice that $C$ leaves the expression entirely, which is why one measured point is enough.",
    },
    {
      text: "You now have a ratio and one measured variance. Apply the ratio to it, and keep three significant figures so the result can be compared against the lesson's own $n = 6$ row.",
    },
  ],
  solution: {
    steps: [
      {
        description: "Write the law with an unknown constant, so that the constant can be divided away.",
        latex: "\\mathrm{Var}(n) = C\\,2^{-n}",
      },
      {
        description: "The ratio between the two qubit counts depends only on how far apart they are; C cancels.",
        latex: "\\frac{\\mathrm{Var}(6)}{\\mathrm{Var}(4)} = 2^{-(6-4)} = \\tfrac14",
      },
      {
        description:
          "Apply that quarter to the one measured point: $2.707\\times 10^{-2}$ ÷ $4 \\approx 6.77\\times 10^{-3}$. The measured value at $n = 6$ is ≈$7.6\\times 10^{-3}$, about 12% above the prediction, which is unsurprising for a 300-draw estimate set against a trend that is only expected at large $n$.",
      },
    ],
    finalAnswer: "≈$6.77\\times 10^{-3}$",
  },
  explanation: {
    correctIdea:
      "A scaling law is usable without knowing its prefactor, because the prefactor cancels in a ratio. That is what lets one measured point at a size you can simulate say something about a size you cannot.",
    whyCorrect:
      "Two added qubits apply the halving twice, so the measured $2.707\\times 10^{-2}$ falls to about a quarter of itself. The measured $n = 6$ value sits ≈12% higher, which is the useful part of the exercise: the proportionality gives the trend, not an exact value. A big-O statement is only a bound up to a constant, and a 300-draw variance is itself a noisy estimate.",
    whyWrong: [
      "Reporting the $n = 4$ value unchanged treats a scaling law as a constant, which is the reading that makes barren plateaus sound harmless.",
      "Halving once instead of twice counts the qubits added as one rather than two, and understates how fast the gradient signal disappears.",
    ],
  },
};
