import type { NumericProblem } from "@/lib/problems/types";

const value = Math.SQRT2;

export const productStateNotEigenstate: NumericProblem = {
  meta: {
    slug: "product-state-not-eigenstate",
    title: "How Different Is a Product State From Its Own Exchange?",
    course: "identical-particles",
    lesson: "quantum-mechanics/identical-particles/indistinguishability",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["exchange-operator"],
    prerequisites: ["quantum-mechanics/identical-particles/indistinguishability"],
  },
  question: {
    type: "numeric",
    prompt: "For the plain product $|0\\rangle\\otimes|1\\rangle$ (a 3-state single-particle basis), compute the distance $\\Vert\\psi  - P_{12}\\psi\\Vert$ between the state and its own exchange. A +1 eigenstate would give 0 and a −1 eigenstate would give 2.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "$P_{12}|0\\rangle\\otimes|1\\rangle = |1\\rangle\\otimes|0\\rangle$, a different basis vector from $|0\\rangle\\otimes|1\\rangle$. Compute the norm of their difference.",
    nearMisses: [
      { value: 0, feedback: "Zero would mean the exchange left the state alone, making it an eigenstate. Swapping the two particles here produces a different basis vector entirely." },
      { value: 2, feedback: "2 is the squared distance, $1^{2} + 1^{2}$. The norm is its square root." },
      { value: 1, feedback: "1 is the norm of $\\psi$ itself. The difference $\\psi  - P_{12}\\psi$ has two nonzero components, each of magnitude 1, so it is longer than either vector alone." },
    ],
  },
  hints: [
    { text: "$|0\\rangle\\otimes|1\\rangle$ has a 1 in the '(particle1=0, particle2=1)' slot; its exchange has a 1 in the '(particle1=1, particle2=0)' slot instead." },
    { text: "These are two different standard basis vectors, orthogonal to each other." },
    { text: "The difference of the two vectors has a component of magnitude 1 in each of two slots. Add the squares of its components, then take the square root." },
  ],
  solution: {
    steps: [{ description: "$|0\\rangle\\otimes|1\\rangle$ and $P_{12}(|0\\rangle\\otimes|1\\rangle) = |1\\rangle\\otimes|0\\rangle$ are orthogonal unit vectors, so $\\Vert\\psi -P_{12}\\psi\\Vert = \\sqrt{1^{2}+1^{2}} = \\sqrt{2} \\approx 1.414$." }],
    finalAnswer: "$\\sqrt{2} \\approx 1.414$",
  },
  explanation: {
    correctIdea: "A distance of $\\sqrt{2}$ is neither the 0 of a +1 eigenstate nor the 2 of a −1 eigenstate, so the product state is not an exchange eigenstate.",
    whyCorrect: "Exchanging the two labels sends $|0\\rangle\\otimes|1\\rangle$ to the orthogonal vector $|1\\rangle\\otimes|0\\rangle$, so the difference has norm $\\sqrt{2}$.",
    whyWrong: ["A result of 0 would mean the product state is an eigenstate of exchange with eigenvalue +1, which for a product happens only when the two single-particle states are the same."],
  },
};
