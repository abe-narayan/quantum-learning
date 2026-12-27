import type { NumericProblem } from "@/lib/problems/types";

export const choiBlockEigenvalueAtGamma: NumericProblem = {
  meta: {
    slug: "choi-block-eigenvalue-at-gamma",
    title: "Amplitude Damping's Choi-Matrix Block Eigenvalue",
    course: "quantum-information-theory",
    lesson: "quantum-mastery/quantum-information-theory/quantum-channels-kraus-and-choi",
    difficulty: "master",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["choi-matrix", "amplitude-damping"],
    prerequisites: ["quantum-mastery/quantum-information-theory/quantum-channels-kraus-and-choi"],
  },
  question: {
    type: "numeric",
    prompt:
      "Amplitude damping's Choi matrix has a 2×2 block with entries $\\begin{pmatrix} 1 & \\sqrt{1-\\gamma} \\\\ \\sqrt{1-\\gamma} & 1-\\gamma \\end{pmatrix}$. Its determinant is exactly 0 for every $\\gamma$ (since $(\\sqrt{1-\\gamma})^2 = 1-\\gamma$ exactly), so its two eigenvalues are $\\{\\text{trace}, 0\\} = \\{2-\\gamma, 0\\}$. What is the nonzero eigenvalue at $\\gamma=0.6$?",
    inputHint: "exact value",
  },
  answer: {
    type: "numeric",
    value: 1.4,
    tolerance: 0.001,
    incorrectFeedback: "With the determinant identically zero, the eigenvalues are the trace and zero, so the nonzero one is $2-\\gamma$. If you solved a quadratic and got something else, recheck the determinant: the square root squares back exactly, so it vanishes for every $\\gamma$.",
    nearMisses: [
      { value: 0.6, feedback: "0.6 is $\\gamma$ itself. The nonzero eigenvalue is the block's trace, $1 + (1 - \\gamma)$." },
      { value: 0.4, feedback: "0.4 is $1 - \\gamma$, the block's lower-right entry. The trace adds the upper-left entry of 1 to it." },
      { value: 2, feedback: "2 is the trace at $\\gamma = 0$. Damping reduces it linearly to $2 - \\gamma$." },
    ],
  },
  hints: [
    { text: "The two eigenvalues of a 2×2 block always sum to its trace; check that against the zero determinant." },
  ],
  solution: {
    steps: [
      { description: "The block's determinant is $1\\cdot(1-\\gamma)-(\\sqrt{1-\\gamma})^2=(1-\\gamma)-(1-\\gamma)=0$ for every $\\gamma$." },
      { description: "With determinant exactly 0, the two eigenvalues are the trace and 0: $\\{2-\\gamma,\\ 0\\}$." },
      { description: "At $\\gamma=0.6$: $2-0.6=1.4$." },
    ],
    finalAnswer: "The nonzero eigenvalue is 1.4, and the other is exactly 0.",
  },
  explanation: {
    correctIdea: "For every $0 < \\gamma \\leq 1$, amplitude damping's Choi matrix has rank exactly 2 (matching its 2-Kraus-operator minimal representation; at $\\gamma = 0$ it is the identity channel, with rank 1), and one of that 2×2 block's two eigenvalues is always identically zero.",
    whyCorrect: "That vanishing eigenvalue is why the Choi-eigenvector reconstruction returns only two Kraus operators carrying any weight, recovering amplitude damping's own $K_0$ and $K_1$ rather than a redundant set of four.",
  },
};
