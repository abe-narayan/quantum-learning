import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const possibleExchangeEigenvalues: MultipleChoiceProblem = {
  meta: {
    slug: "possible-exchange-eigenvalues",
    title: "What Eigenvalues Can P₁₂ Have?",
    course: "identical-particles",
    lesson: "quantum-mechanics/identical-particles/indistinguishability",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "multiple-choice",
    tags: ["exchange-operator"],
    prerequisites: ["quantum-mechanics/identical-particles/indistinguishability"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Given $P_{12}^{2} = I$, what are the only possible eigenvalues of the exchange operator $P_{12}$?",
    options: [
      { id: "a", text: "+1 and −1" },
      { id: "b", text: "Any complex number with magnitude 1" },
      { id: "c", text: "0 and 1" },
      { id: "d", text: "+1 only" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "This would be the answer for a general unitary operator, but $P_{12}^{2} = I$ is a stronger constraint than unitarity alone: it pins $\\lambda^{2}$ to exactly 1, not just $|\\lambda|$ to 1.",
      c: "0 is not possible: $P_{12}$ is invertible (it's its own inverse), so it cannot have a zero eigenvalue.",
      d: "That would follow if $P_{12}^{2} = I$ forced $P_{12} = I$, but squaring to the identity does not make an operator the identity: $\\lambda^{2} = 1$ has a second root, $\\lambda = -1$, and a state can perfectly well pick up that sign. Discarding it would leave no fermions.",
    },
    defaultIncorrectFeedback: "Use $\\lambda^{2} = 1$ (from $P_{12}^{2} = I$ applied to an eigenstate) to narrow down the possible eigenvalues.",
  },
  hints: [
    { text: "Start from an eigenstate: suppose $P_{12}\\psi = \\lambda\\psi$, and apply $P_{12}$ a second time." },
    { text: "That gives $P_{12}^{2}\\psi = \\lambda^{2}\\psi$. Now use the fact you were given about $P_{12}^{2}$." },
    { text: "You are left with an equation in $\\lambda$ alone. Solve it over the complex numbers." },
  ],
  solution: {
    steps: [{ description: "Applying $P_{12}$ twice to an eigenstate gives $\\lambda^{2}\\psi$, and $P_{12}^{2} = I$ gives $\\psi$. So $\\lambda^{2} = 1$, whose only solutions are $\\lambda = +1$ and $\\lambda = -1$. Bosons are the particles with $+1$ and fermions those with $-1$." }],
    finalAnswer: "+1 and −1, the only solutions of $\\lambda^{2} = 1$.",
  },
  explanation: {
    correctIdea: "$P_{12}^{2} = I$ limits the eigenvalues to +1 and −1. That every physical state is an exchange eigenstate is a further assumption, the symmetrization postulate, and together they leave exactly two kinds of identical particle in three dimensions. Anyons in two dimensions escape only because a physical exchange there is more than this relabeling.",
    whyCorrect: "$\\lambda^{2} = 1$ has precisely two solutions.",
    whyWrong: [
      { optionId: "b", text: "Applies the weaker constraint. Unitarity gives $|\\lambda| = 1$; squaring to the identity gives $\\lambda^{2} = 1$, which is stronger." },
      { optionId: "c", text: "Allows a zero eigenvalue on an operator that is its own inverse, and an invertible operator has none." },
      { optionId: "d", text: "Solves $\\lambda^{2} = 1$ halfway. Keeping only the positive root reads $P_{12}^{2} = I$ as $P_{12} = I$ and erases fermions from the theory." },
    ],
  },
};
