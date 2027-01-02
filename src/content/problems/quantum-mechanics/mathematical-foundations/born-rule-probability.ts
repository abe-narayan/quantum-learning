import type { NumericProblem } from "@/lib/problems/types";

export const bornRuleProbability: NumericProblem = {
  meta: {
    slug: "born-rule-probability",
    title: "A Born Rule Calculation",
    course: "mathematical-foundations",
    lesson: "quantum-mechanics/mathematical-foundations/probability-and-quantum-states",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["born-rule", "measurement"],
    prerequisites: ["quantum-mechanics/mathematical-foundations/probability-and-quantum-states"],
  },
  question: {
    type: "numeric",
    prompt:
      "A Hermitian observable has eigenvalues $+1,-1$ with eigenvectors $|e_+\\rangle,|e_-\\rangle$. A system is in state $|\\psi\\rangle$ with $\\langle e_+|\\psi\\rangle=0.6i$ and $\\langle e_-|\\psi\\rangle=0.8$. What is $P(+1)$?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: 0.36,
    tolerance: 0.01,
    incorrectFeedback: "The Born rule is $P(\\lambda) = |\\langle e|\\psi\\rangle|^{2}$, not $\\langle e|\\psi\\rangle$ itself.",
    nearMisses: [
      { value: 0.6, feedback: "0.6 is the size of the overlap itself. The Born rule squares it." },
      { value: -0.36, feedback: "Squaring $0.6i$ as a plain number gives −0.36, and a probability cannot be negative. Square the modulus, $|0.6i|^2$, not the number." },
      { value: 0.64, feedback: "0.64 is $P(-1)$, from the other overlap. The +1 outcome uses $\\langle e_{+}|\\psi\\rangle = 0.6i$." },
    ],
  },
  hints: [
    { text: "The two numbers given are overlaps, which are amplitudes rather than probabilities. Notice that their sizes do not sum to 1, but their squared sizes do." },
    { text: "The Born rule is what turns the amplitude for one outcome into that outcome's probability. Apply it to the overlap with the eigenvector belonging to the outcome asked for." },
    { text: "Only one of the two overlaps belongs to the $+1$ outcome. Choose that one before squaring, then check that the two probabilities you could build this way still add to 1." },
  ],
  solution: {
    steps: [
      { description: "Apply the Born rule.", latex: "P(+1) = |\\langle e_+|\\psi\\rangle|^2 = |0.6i|^2" },
      { description: "Simplify.", latex: "P(+1) = 0.36" },
    ],
    finalAnswer: "$P(+1) = 0.36$",
  },
  explanation: {
    correctIdea: "Probabilities come from squared overlaps with eigenvectors, just as the Born rule states.",
    whyCorrect: "$|0.6i|^{2} = 0.6^{2} = 0.36$; the i drops out of the modulus. (Check: $P(-1) = 0.8^{2} = 0.64$, and 0.36+0.64=1, consistent with normalization.)",
    whyWrong: ["Using 0.6 directly as a probability skips the squaring the Born rule requires."],
  },
};
