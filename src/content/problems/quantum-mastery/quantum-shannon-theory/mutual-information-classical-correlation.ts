import type { NumericProblem } from "@/lib/problems/types";

export const mutualInformationClassicalCorrelation: NumericProblem = {
  meta: {
    slug: "mutual-information-classical-correlation",
    title: "Mutual Information of a Symmetric Classically Correlated State",
    course: "quantum-shannon-theory",
    lesson: "quantum-mastery/quantum-shannon-theory/quantum-entropy-and-information-measures",
    difficulty: "intermediate",
    estimatedMinutes: 8,
    problemType: "numeric",
    tags: ["quantum-mutual-information", "von-neumann-entropy", "classical-correlation"],
    prerequisites: ["quantum-mastery/quantum-shannon-theory/quantum-entropy-and-information-measures"],
  },
  question: {
    type: "numeric",
    prompt:
      "Consider $\\rho_{AB} = 0.8|00\\rangle\\langle 00| + 0.2|11\\rangle\\langle 11|$, a classical (no coherence) mixture, so $A$ and $B$ always agree but are not entangled. Compute the quantum mutual information $I(A{:}B) = S(\\rho_A) + S(\\rho_B) - S(\\rho_{AB})$, in bits.",
    inputHint: "bits, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.721928,
    tolerance: 0.001,
    incorrectFeedback:
      "$\\rho_{AB}$ is already diagonal with eigenvalues (0.8, 0, 0, 0.2), so $S(\\rho_{AB}) = -0.8\\log_2 0.8 - 0.2\\log_2 0.2$. Tracing out either qubit leaves the same distribution (0.8, 0.2) on the other, so $S(\\rho_A) = S(\\rho_B) = S(\\rho_{AB})$ exactly, which makes $I(A:B)$ equal to that same single Shannon entropy.",
    nearMisses: [
      { value: 1.443856, tolerance: 0.003, feedback: "That is $S(\\rho_A) + S(\\rho_B)$, with $S(\\rho_{AB})$ never subtracted. All three entropies coincide here, so one of them cancels." },
      { value: 2, feedback: "2 bits is a Bell state's mutual information. This state is classically correlated, not entangled, and carries strictly less." },
      { value: 0, feedback: "Zero mutual information would mean A and B are independent. They always agree here, which is as correlated as classical bits get." },
    ],
  },
  hints: [
    { text: "$\\rho_{AB}$ is diagonal in the computational basis, with eigenvalues 0.8, 0, 0, 0.2, so $S(\\rho_{AB})$ can be read off directly as a Shannon entropy." },
    { text: "Tracing out qubit $B$ from $|00\\rangle\\langle 00|$ leaves $|0\\rangle\\langle 0|$, and from $|11\\rangle\\langle 11|$ leaves $|1\\rangle\\langle 1|$, so $\\rho_A = 0.8|0\\rangle\\langle 0| + 0.2|1\\rangle\\langle 1|$, and symmetrically for $\\rho_B$." },
    { text: "$S(\\rho_A) = S(\\rho_B) = S(\\rho_{AB}) = H(0.8, 0.2)$, so $I(A{:}B) = S(\\rho_A) + S(\\rho_B) - S(\\rho_{AB})$ simplifies." },
  ],
  solution: {
    steps: [
      { description: "$\\rho_{AB}$ is already diagonal: eigenvalues $(0.8, 0, 0, 0.2)$, so $S(\\rho_{AB}) = H(0.8,0.2) = -0.8\\log_2(0.8) - 0.2\\log_2(0.2) \\approx 0.721928$ bits." },
      { description: "Partial trace over either qubit of a state that is a mixture of $|00\\rangle\\langle00|$ and $|11\\rangle\\langle11|$ reproduces the same $(0.8,0.2)$ distribution on the remaining qubit: $\\rho_A=\\rho_B=\\text{diag}(0.8,0.2)$, so $S(\\rho_A)=S(\\rho_B)\\approx0.721928$ bits too." },
      { description: "$I(A:B) = S(\\rho_A)+S(\\rho_B)-S(\\rho_{AB}) = 0.721928+0.721928-0.721928 = 0.721928$ bits." },
    ],
    finalAnswer: "$I(A:B) \\approx 0.721928$ bits.",
  },
  explanation: {
    correctIdea: "For a state where $A$ and $B$ are perfectly, classically correlated (always equal, never entangled), all three entropies $S(\\rho_A)$, $S(\\rho_B)$, and $S(\\rho_{AB})$ coincide, so $I(A:B)$ reduces to exactly that single shared value.",
    whyCorrect: "This is the quantum mutual information reducing to its classical Shannon-theory counterpart for two perfectly correlated classical bits: knowing $B$ tells you $A$ completely, and the 'total correlation' $I(A:B)$ is exactly the entropy of either variable, since there is no independent uncertainty left over once you condition on the other.",
    whyWrong: ["Assuming this state is entangled because $I(A:B) > 0$. Mutual information alone cannot distinguish classical correlation from entanglement; both give a positive number. This state is separable, a probabilistic mixture of two unentangled product states, unlike the Bell state with its $I(A:B) = 2$ bits."],
  },
};
