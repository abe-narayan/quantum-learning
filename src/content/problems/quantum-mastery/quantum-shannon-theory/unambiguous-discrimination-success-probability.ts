import type { NumericProblem } from "@/lib/problems/types";

export const unambiguousDiscriminationSuccessProbability: NumericProblem = {
  meta: {
    slug: "unambiguous-discrimination-success-probability",
    title: "Success Probability of Optimal Unambiguous Discrimination",
    course: "quantum-shannon-theory",
    lesson: "quantum-mastery/quantum-shannon-theory/povms-and-generalized-measurement",
    difficulty: "intermediate",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["povm", "unambiguous-state-discrimination", "naimark"],
    prerequisites: ["quantum-mastery/quantum-shannon-theory/povms-and-generalized-measurement"],
  },
  question: {
    type: "numeric",
    prompt:
      "Two non-orthogonal qubit states $|\\psi_1\\rangle = |0\\rangle$ and $|\\psi_2\\rangle = 0.8|0\\rangle + 0.6|1\\rangle$ have overlap $s = \\langle\\psi_1|\\psi_2\\rangle = 0.8$. Take the optimal 3-outcome unambiguous-discrimination POVM $(E_1, E_2, E_3)$ for equal priors, built as $E_1 = \\frac{1}{1+s}\\,|\\psi_2^\\perp\\rangle\\langle\\psi_2^\\perp|$ (and $E_2$ symmetrically, with $E_3$ = $I - E_1 - E_2$ the inconclusive outcome). If the system is actually prepared in $|\\psi_1\\rangle$, what is the probability of correctly and unambiguously identifying it as $|\\psi_1\\rangle$ (i.e. $P(E_1)$)?",
    inputHint: "as a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.2,
    tolerance: 0.001,
    incorrectFeedback:
      "Evaluate $\\mathrm{Tr}(E_1|\\psi_1\\rangle\\langle\\psi_1|)$: find the state orthogonal to $\\psi_2$, square its overlap with $|0\\rangle$, and divide by $1+s$.",
    nearMisses: [
      { value: 0.8, feedback: "0.8 is the inconclusive probability, which equals the overlap s. The success probability is its complement." },
      { value: 0.36, tolerance: 0.002, feedback: "0.36 is $|\\langle\\psi_2^\\perp|\\psi_1\\rangle|^2 = 1 - s^2$ with the factor $1/(1+s)$ left off." },
    ],
  },
  hints: [
    { text: "$P(E_1 \\mid \\text{true state } \\psi_1) = \\mathrm{Tr}(E_1 |\\psi_1\\rangle\\langle\\psi_1|) = \\kappa\\,|\\langle\\psi_2^\\perp|\\psi_1\\rangle|^2$, with $\\kappa = 1/(1+s)$." },
    { text: "To write $|\\psi_2^\\perp\\rangle$, swap the two amplitudes of $\\psi_2$ and flip one sign. Then take its overlap with $|0\\rangle$." },
    { text: "Divide the squared overlap by $1+s$. Check that you have the probability of the outcome $E_1$, not of the inconclusive outcome $E_3$." },
  ],
  solution: {
    steps: [
      { description: "The state orthogonal to $\\psi_2$ is $|\\psi_2^\\perp\\rangle = 0.6|0\\rangle - 0.8|1\\rangle$, so $|\\langle\\psi_2^\\perp|\\psi_1\\rangle|^2 = 0.36$." },
      { description: "$P(E_1) = \\mathrm{Tr}(E_1|\\psi_1\\rangle\\langle\\psi_1|) = 0.36/(1+s) = 0.36/1.8 = 0.2$, which is $1-s$." },
    ],
    finalAnswer: "$P(E_1 \\mid \\text{true state } \\psi_1) = 0.2$.",
  },
  explanation: {
    correctIdea: "The optimal unambiguous discrimination POVM trades a nonzero inconclusive rate (probability s) for a zero misidentification rate; the remaining probability 1-s goes to correctly identifying the true state.",
    whyCorrect: "This is a direct instance of the general result $P(\\text{success}) = 1 - |\\langle\\psi_1|\\psi_2\\rangle|$, re-derived from $E_1 = \\frac{1}{1+s}\\,|\\psi_2^\\perp\\rangle\\langle\\psi_2^\\perp|$ and $\\mathrm{Tr}(E_1\\rho_1)$ for the specific overlap $s = 0.8$.",
    whyWrong: [
      "Reporting $s = 0.8$ itself confuses the inconclusive probability with the success probability. The two are complementary, summing to 1 since $P(E_2) = 0$ exactly for this input state, not equal.",
      "Using the Helstrom minimum-error formula instead of the unambiguous-discrimination formula answers a different question: minimum-error discrimination is a forced 2-outcome decision with no inconclusive option, not the same setup as this problem.",
    ],
  },
};
