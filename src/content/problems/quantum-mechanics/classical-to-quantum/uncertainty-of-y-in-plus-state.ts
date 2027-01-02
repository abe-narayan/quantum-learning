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
    incorrectFeedback: "Find $\\langle Y\\rangle$ and $\\langle Y^{2}\\rangle$ separately, recalling that every Pauli operator squares to the identity. $\\Delta Y$ is the square root of $\\langle Y^{2}\\rangle-\\langle Y\\rangle^{2}$.",
    nearMisses: [
      { value: 0, feedback: "Zero uncertainty means the state is an eigenstate of Y. $|+\\rangle$ is an eigenstate of X; measuring Y on it gives ±1 with equal probability." },
      { value: Math.SQRT1_2, tolerance: 0.01, feedback: "$1/\\sqrt{2}$ is the size of each amplitude in $|+\\rangle$, and as $\\Delta Y$ it would need a variance of 1/2. Since $Y^{2} = I$, $\\langle Y^{2}\\rangle$ is 1, not 1/2. Subtract $\\langle Y\\rangle^{2}$ from that and take the square root." },
    ],
  },
  hints: [
    { text: "Uncertainty needs two ingredients, $\\langle Y\\rangle$ and $\\langle Y^{2}\\rangle$, and one of them comes free: every Pauli operator squares to the identity. Start there." },
    { text: "Since $Y^{2} = I$, its expectation is fixed regardless of the state. The real work is $\\langle Y\\rangle = \\langle +|Y|+\\rangle$: write out $Y|+\\rangle$ and take its overlap with $\\langle +|$." },
    { text: "Put your value of $\\langle Y\\rangle$ into $\\operatorname{Var}(Y)=\\langle Y^{2}\\rangle-\\langle Y\\rangle^{2}$, then take the square root." },
  ],
  solution: {
    steps: [
      { description: "$Y^2=I$, so $\\langle Y^2\\rangle = 1$." },
      { description: "Since $Y|0\\rangle = i|1\\rangle$ and $Y|1\\rangle = -i|0\\rangle$, the two terms of $\\langle Y\\rangle$ cancel.", latex: "\\begin{aligned} Y|+\\rangle &= \\tfrac{1}{\\sqrt2}\\left(i|1\\rangle - i|0\\rangle\\right) \\\\ \\langle Y\\rangle &= \\langle+|Y|+\\rangle = \\tfrac12(i - i) = 0 \\end{aligned}" },
      { description: "Variance and uncertainty.", latex: "\\operatorname{Var}(Y) = 1 - 0 = 1, \\quad \\Delta Y = 1" },
    ],
    finalAnswer: "$\\Delta Y = 1$",
  },
  explanation: {
    correctIdea: "$|+\\rangle$ is an eigenstate of X, and in it $\\langle Y\\rangle = \\langle Z\\rangle = 0$. Since $Y^{2} = Z^{2} = I$, both Y and Z then have the maximal uncertainty 1.",
    whyCorrect: "$\\langle Y\\rangle = 0$ and $\\langle Y^{2}\\rangle = 1$ give $\\operatorname{Var}(Y) = 1$ directly.",
    whyWrong: ["Assuming $\\Delta Y = 0$ confuses $|+\\rangle$ (an eigenstate of X) with an eigenstate of $Y$, which it isn't."],
  },
};
