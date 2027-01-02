import type { NumericProblem } from "@/lib/problems/types";

export const uncertaintyBoundYZ: NumericProblem = {
  meta: {
    slug: "uncertainty-bound-yz",
    title: "The Uncertainty Bound for Y and Z",
    course: "classical-to-quantum",
    lesson: "quantum-mechanics/classical-to-quantum/expectation-values-and-uncertainty",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["uncertainty", "commutators"],
    prerequisites: ["quantum-mechanics/classical-to-quantum/expectation-values-and-uncertainty"],
  },
  question: {
    type: "numeric",
    prompt:
      "For the Pauli matrices, $[Y,Z]=2iX$. Compute the uncertainty-relation bound $\\tfrac12|\\langle[Y,Z]\\rangle|$ in the state $|+\\rangle=(|0\\rangle+|1\\rangle)/\\sqrt2$.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: 1,
    tolerance: 0.01,
    incorrectFeedback: "$\\langle [Y,Z]\\rangle = 2i\\langle X\\rangle$. Two things are easy to lose: the halving at the end and the magnitude of the imaginary unit. Track the factor of two from the commutator and the half in front of the bound separately.",
    nearMisses: [
      { value: 2, feedback: "2 is $|\\langle [Y,Z]\\rangle|$ before the bound's factor of 1/2 is applied." },
      { value: 0.5, feedback: "0.5 halves $\\langle X\\rangle$ but drops the commutator's own factor of 2. Both factors are in play: $[Y,Z] = 2iX$, and the bound halves the result." },
      { value: 0, feedback: "0 is what $\\langle Y\\rangle$ and $\\langle Z\\rangle$ give in $|+\\rangle$. The bound uses the expectation value of the commutator instead, which is proportional to $X$, and $|+\\rangle$ is an eigenstate of $X$." },
    ],
  },
  hints: [
    { text: "The bound needs the commutator's expectation value, and the commutator is proportional to $X$. Evaluate $\\langle+|X|+\\rangle$ first." },
    { text: "$\\langle [Y,Z]\\rangle = 2i\\langle X\\rangle$. Substitute your $\\langle X\\rangle$ and take the magnitude; the imaginary unit contributes nothing extra to it." },
    { text: "Halve the magnitude you found, keeping the commutator's factor of two distinct from the half in front of the bound." },
  ],
  solution: {
    steps: [
      { description: "Compute the commutator expectation. Since $X|+\\rangle = |+\\rangle$, $\\langle X\\rangle = 1$.", latex: "\\langle[Y,Z]\\rangle = 2i\\langle X\\rangle = 2i" },
      { description: "Take its magnitude and halve it.", latex: "\\tfrac12|2i| = 1" },
    ],
    finalAnswer: "$1$",
  },
  explanation: {
    correctIdea: "In $|+\\rangle$, $\\langle Y\\rangle = \\langle Z\\rangle = 0$ and $Y^{2} = Z^{2} = I$, so $\\Delta Y = \\Delta Z = 1$ and $\\Delta Y\\cdot\\Delta Z = 1$ equals this bound exactly.",
    whyCorrect: "This is the expected behavior for $|+\\rangle$, a special minimum-uncertainty state for the Y,Z pair.",
    whyWrong: ["Dropping the ½ factor, or the magnitude of i, gives the wrong value."],
  },
};
