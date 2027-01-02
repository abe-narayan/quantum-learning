import type { NumericProblem } from "@/lib/problems/types";

export const distinctJointEigenvaluePairs: NumericProblem = {
  meta: {
    slug: "distinct-joint-eigenvalue-pairs",
    title: "Counting Distinct Joint Eigenvalue Pairs",
    course: "operators-observables-measurement",
    lesson: "quantum-mechanics/operators-observables-measurement/complete-sets-of-commuting-observables",
    difficulty: "beginner",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["csco", "degeneracy"],
    prerequisites: ["quantum-mechanics/operators-observables-measurement/complete-sets-of-commuting-observables"],
  },
  question: {
    type: "numeric",
    prompt: "For $N = \\operatorname{diag}(1,1,2)$ and $M = \\operatorname{diag}(5,-5,7)$ on $\\mathbb{C}^3$, how many distinct ($N$, $M$) eigenvalue pairs occur across the 3 basis states?",
    inputHint: "an integer",
  },
  answer: {
    type: "numeric",
    value: 3,
    tolerance: 0,
    incorrectFeedback: "List the (N,M) pair for each basis state and count how many distinct pairs appear. If you counted N's eigenvalues alone, you missed that the joint pair resolves N's degeneracy.",
    nearMisses: [
      { value: 2, feedback: "2 counts N's distinct eigenvalues, 1 and 2. The joint pair adds M's value, which separates the two states that share $N = 1$." },
      { value: 6, feedback: "6 counts every combination of N's and M's values. A pair occurs only if one basis state carries both values, so read the two diagonals position by position." },
    ],
  },
  hints: [
    { text: "Each basis state carries one eigenvalue from $N$ and one from $M$. What is being counted is those two-part labels, not either operator's spectrum on its own." },
    { text: "Read the two diagonals in step: for each of the three basis states, write down its ordered pair (its $N$ value, its $M$ value)." },
    { text: "Two basis states share an $N$ value. Check whether their $M$ values also agree before deciding whether their labels count as one or as two." },
  ],
  solution: {
    steps: [
      { description: "$|0\\rangle\\to(1,5)$, $|1\\rangle\\to(1,-5)$, $|2\\rangle\\to(2,7)$: three pairs, all mutually distinct." },
    ],
    finalAnswer: "$3$ distinct pairs, confirming $\\{N,M\\}$ is a complete set of commuting observables (CSCO) for this space.",
  },
  explanation: {
    correctIdea: "$M$ takes different values on the two states that share $N=1$, so measuring both observables tells all three basis states apart.",
    whyCorrect: "Each basis state gives one pair, and no two of the pairs are the same.",
    whyWrong: ["Counting only N's distinct eigenvalues (2, since N has values 1 and 2) misses the point: the question asks about the joint pair, which resolves N's own degeneracy."],
  },
};
