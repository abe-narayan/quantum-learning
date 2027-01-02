import type { NumericProblem } from "@/lib/problems/types";

const value = 0;

export const antisymmetricEigenvalueCheck: NumericProblem = {
  meta: {
    slug: "antisymmetric-eigenvalue-check",
    title: "Exchanging the Two Particles",
    course: "identical-particles",
    lesson: "quantum-mechanics/identical-particles/bosons-and-fermions",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["fermions", "exchange-operator"],
    prerequisites: ["quantum-mechanics/identical-particles/bosons-and-fermions"],
  },
  question: {
    type: "numeric",
    prompt: "For $\\psi = (|0\\rangle\\otimes|1\\rangle  -|1\\rangle\\otimes|0\\rangle)/\\sqrt{2}$, swap the two particles' labels to get $P_{12}\\psi$, then compute $\\Vert\\psi  + P_{12}\\psi\\Vert$. What does it equal?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.001,
    nearMisses: [
      { value: 2, tolerance: 0.01, feedback: "2 is what $\\Vert\\psi  - P_{12}\\psi\\Vert$ gives: on an antisymmetric state, subtracting the swapped copy reinforces rather than cancels. The prompt adds it." },
      { value: 1, tolerance: 0.01, feedback: "1 is the norm of $\\psi$ on its own. The quantity asked for combines $\\psi$ with its swapped copy first, and only then takes a norm." },
      { value: 1.4142135623730951, tolerance: 0.01, feedback: "$\\sqrt{2}$ is what you get by adding the two norms in quadrature, as though the terms were orthogonal. They are not: they are exact negatives, so they cancel outright rather than combining." },
    ],
    incorrectFeedback: "Swap the two kets in each term of $\\psi$, compare the result with $\\psi$, and add the two vectors component by component before taking any norm.",
  },
  hints: [
    { text: "A -1 eigenstate satisfies $P_{12}\\psi = -\\psi$." },
    { text: "Swap the two kets in each term of $\\psi$ to see whether this state satisfies that relation, then substitute for $P_{12}\\psi$ in $\\psi + P_{12}\\psi$." },
    { text: "Simplify the sum to a single vector first, and only then take its norm." },
  ],
  solution: {
    steps: [{ description: "Swapping labels gives $P_{12}\\psi = (|1\\rangle\\otimes|0\\rangle  -|0\\rangle\\otimes|1\\rangle)/\\sqrt{2} = -\\psi$, so $\\psi +P_{12}\\psi = \\psi -\\psi = 0$ exactly. The norm of the zero vector is 0." }],
    finalAnswer: "0",
  },
  explanation: {
    correctIdea: "Checking $\\psi +P_{12}\\psi = 0$ (rather than $\\psi -P_{12}\\psi = 0$) is the way to confirm a −1 eigenvalue specifically, distinct from the +1 check used for the symmetric combination.",
    whyCorrect: "Direct computation: the swap reverses the sign of the antisymmetric combination.",
    whyWrong: ["A nonzero result would mean $\\psi$ is not a −1 eigenstate, contradicting the antisymmetric construction; for this $\\psi$ it would mean an error in the swap."],
  },
};
