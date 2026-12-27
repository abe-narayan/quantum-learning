import type { NumericProblem } from "@/lib/problems/types";

export const uncertaintyOfYInPlusState: NumericProblem = {
  meta: {
    slug: "uncertainty-of-y-in-plus-state",
    title: "Uncertainty of Pauli-Y in |+⟩",
    course: "classical-to-quantum",
    lesson: "quantum-mechanics/classical-to-quantum/expectation-values-and-uncertainty",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["uncertainty", "pauli-operators"],
    prerequisites: ["quantum-mechanics/classical-to-quantum/expectation-values-and-uncertainty"],
  },
  question: {
    type: "numeric",
    prompt:
      "In the state $|+\\rangle=\\frac{1}{\\sqrt2}(|0\\rangle+|1\\rangle)$, compute $\\Delta Y$, the uncertainty of the Pauli-$Y$ operator.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: 1,
    tolerance: 0.01,
    incorrectFeedback: "Find $\\langle Y\\rangle$ and $\\langle Y^{2}\\rangle$ separately, recalling that every Pauli operator squares to the identity. If you answered zero, you treated $|+\\rangle$ as an eigenstate of $Y$; it is an eigenstate of X, which is a different operator.",
    nearMisses: [
      { value: 0, feedback: "Zero uncertainty means the state is an eigenstate of Y. $|+\\rangle$ is an eigenstate of X; measuring Y on it gives ±1 with equal probability." },
      { value: Math.SQRT1_2, tolerance: 0.01, feedback: "$1/\\sqrt{2}$ would need a variance of 1/2. Here $\\langle Y^{2}\\rangle = 1$ because $Y^{2} = I$, and $\\langle Y\\rangle = 0$, so the variance is 1 and $\\Delta Y = 1$." },
    ],
  },
  hints: [
    { text: "Uncertainty needs two ingredients, $\\langle Y\\rangle$ and $\\langle Y^{2}\\rangle$, and one of them comes free: every Pauli operator squares to the identity. Start there." },
    { text: "Since $Y^{2} = I$, its expectation is fixed regardless of the state. The real work is $\\langle Y\\rangle = \\langle +|Y|+\\rangle$: write out $Y|+\\rangle$ and watch the imaginary terms cancel." },
    { text: "With $\\langle Y\\rangle$ vanishing, the variance is just $\\langle Y^{2}\\rangle$. Take the square root to get $\\Delta Y$." },
  ],
  solution: {
    steps: [
      { description: "$Y^2=I$, so $\\langle Y^2\\rangle = 1$." },
      { description: "$\\langle Y\\rangle = \\langle+|Y|+\\rangle = 0$ (direct computation)." },
      { description: "Variance and uncertainty.", latex: "\\operatorname{Var}(Y) = 1 - 0 = 1, \\quad \\Delta Y = 1" },
    ],
    finalAnswer: "$\\Delta Y = 1$",
  },
  explanation: {
    correctIdea: "$|+\\rangle$ is an eigenstate of X, not Y or Z, so both Y and Z have maximal uncertainty (1) in this state.",
    whyCorrect: "$\\langle Y\\rangle = 0$ and $\\langle Y^{2}\\rangle = 1$ give $\\operatorname{Var}(Y) = 1$ directly.",
    whyWrong: ["Assuming $\\Delta Y = 0$ confuses $|+\\rangle$ (an eigenstate of X) with an eigenstate of $Y$, which it isn't."],
  },
};
