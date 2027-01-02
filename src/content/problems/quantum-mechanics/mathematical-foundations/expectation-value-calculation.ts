import type { NumericProblem } from "@/lib/problems/types";

export const expectationValueCalculation: NumericProblem = {
  meta: {
    slug: "expectation-value-calculation",
    title: "Computing an Expectation Value",
    course: "mathematical-foundations",
    lesson: "quantum-mechanics/mathematical-foundations/hermitian-operators",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["hermitian-operators", "expectation-value"],
    prerequisites: ["quantum-mechanics/mathematical-foundations/hermitian-operators"],
  },
  question: {
    type: "numeric",
    prompt:
      "For the Hermitian operator $Z=\\begin{pmatrix}1&0\\\\0&-1\\end{pmatrix}$ and the normalized state $|\\psi\\rangle=(\\sqrt{0.8},\\sqrt{0.2})$ (both entries real and positive), compute $\\langle\\psi|Z|\\psi\\rangle$.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: 0.6,
    tolerance: 0.01,
    incorrectFeedback: "For a diagonal Hermitian operator, $\\langle\\psi|Z|\\psi\\rangle = |\\alpha|^{2}$·(top eigenvalue) + $|\\beta|^{2}$·(bottom eigenvalue), where $\\alpha$ and $\\beta$ are the two entries of the state. Weight each eigenvalue by the corresponding probability.",
    nearMisses: [
      { value: Math.sqrt(0.8) - Math.sqrt(0.2), tolerance: 0.01, feedback: "That weights the eigenvalues by the amplitudes rather than the probabilities. Square each entry before weighting." },
      { value: 1, feedback: "1 is $0.8 + 0.2$, the two weights added without their eigenvalues. The 0.2 sits on $-1$, so it pulls the average down." },
      { value: 0, feedback: "0 is the unweighted average of +1 and −1. The two outcomes are not equally likely: 0.8 against 0.2." },
    ],
  },
  hints: [
    { text: "A diagonal operator does not mix the basis components, so each component contributes its own diagonal entry, weighted by how much of the state sits on it." },
    { text: "Those weights are the squared moduli of the state's entries. Read them off before doing any arithmetic with $Z$'s entries." },
    { text: "The entries were written as square roots on purpose: squaring undoes the root, so the two weights are the numbers under them. Check that they add to 1, then attach the correct sign to each." },
  ],
  solution: {
    steps: [
      { description: "Write the state as $(\\alpha,\\beta)$, with $\\alpha=\\sqrt{0.8}$ and $\\beta=\\sqrt{0.2}$, and apply the formula for a diagonal operator.", latex: "\\langle\\psi|Z|\\psi\\rangle = |\\alpha|^2(+1) + |\\beta|^2(-1)" },
      { description: "Substitute $|\\alpha|^2=0.8$, $|\\beta|^2=0.2$.", latex: "\\langle Z\\rangle = 0.8 - 0.2 = 0.6" },
    ],
    finalAnswer: "$\\langle Z\\rangle = 0.6$",
  },
  explanation: {
    correctIdea: "Expectation value is a probability-weighted average of the eigenvalues.",
    whyCorrect: "0.8 of the 'weight' sits on eigenvalue +1 and 0.2 on eigenvalue -1, giving 0.8-0.2=0.6.",
    whyWrong: ["Using $\\alpha$ and $\\beta$ directly instead of $|\\alpha|^{2}$ and $|\\beta|^{2}$ skips the squaring that the Born rule requires."],
  },
};
