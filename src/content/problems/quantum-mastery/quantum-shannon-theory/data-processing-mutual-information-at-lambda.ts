import type { NumericProblem } from "@/lib/problems/types";

export const dataProcessingMutualInformationAtLambda: NumericProblem = {
  meta: {
    slug: "data-processing-mutual-information-at-lambda",
    title: "Mutual Information After Dephasing at λ=0.6",
    course: "quantum-shannon-theory",
    lesson: "quantum-mastery/quantum-shannon-theory/the-data-processing-inequality",
    difficulty: "intermediate",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["data-processing-inequality", "mutual-information", "dephasing-channel"],
    prerequisites: ["quantum-mastery/quantum-shannon-theory/the-data-processing-inequality"],
  },
  question: {
    type: "numeric",
    prompt:
      "A Bell pair has qubit $B$ sent through a dephasing channel of strength $\\lambda$, which multiplies the off-diagonal coherences of $B$ by $(1 - \\lambda)$ and leaves populations unchanged. The lesson derived $I(A{:}B') = 2 - S(AB')(\\lambda)$, where $S(AB')(\\lambda)$ is the binary entropy of $\\lambda/2$: $S(AB') = -(1-\\lambda/2)\\log_2(1-\\lambda/2) - (\\lambda/2)\\log_2(\\lambda/2)$. Compute $I(A:B')$ at $\\lambda = 0.6$, in bits.",
    inputHint: "bits, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 1.118709,
    tolerance: 0.002,
    incorrectFeedback:
      "First compute $S(AB')$ as the binary entropy of $p=\\lambda/2=0.3$: $-0.7\\log_2 0.7 - 0.3\\log_2 0.3$. Then subtract that from 2.",
    nearMisses: [
      { value: 0.881291, tolerance: 0.003, feedback: "That is $S(AB')$ itself. The mutual information subtracts it from $S_A + S_B = 2$ bits." },
      { value: 2, feedback: "2 bits is the undephased Bell pair's mutual information. Dephasing at $\\lambda = 0.6$ has already cost some of it." },
      { value: 1.278, tolerance: 0.005, feedback: "1.278 is the lesson's $\\lambda = 0.4$ entry. More dephasing means less mutual information." },
    ],
  },
  hints: [
    { text: "Start inside $S(AB')$: work out $\\lambda/2$ and $1-\\lambda/2$ at $\\lambda = 0.6$. These are the two nonzero eigenvalues of the joint state." },
    { text: "So $S(AB') = -0.7\\log_2 0.7 - 0.3\\log_2 0.3$. Evaluate both terms with base-2 logarithms." },
    { text: "Subtract $S(AB')$ from 2. The 2 is the sum of the entropies of the two single qubits: dephasing never touches populations, so each keeps 1 bit." },
  ],
  solution: {
    steps: [
      { description: "The dephased Bell state's joint spectrum is $\\{1-\\lambda/2, \\lambda/2, 0, 0\\} = \\{0.7, 0.3, 0, 0\\}$ at $\\lambda = 0.6$." },
      { description: "$S(AB') = -0.7\\log_2(0.7) - 0.3\\log_2(0.3) \\approx 0.360201 + 0.521090$" },
      { description: "$S(AB') \\approx 0.881291$ bits, so $I(A:B') = S_A+S_B-S(AB') = 1+1-0.881291$" },
    ],
    finalAnswer: "$I(A:B') \\approx 1.118709$ bits.",
  },
  explanation: {
    correctIdea:
      "Dephasing one half of a Bell pair leaves each single qubit completely mixed, with 1 bit of entropy, but turns the pure joint state into a mixed one. The entropy the joint state gains is exactly the mutual information the pair loses.",
    whyCorrect:
      "This matches the lesson's fully worked closed form $I(A{:}B')=2-h(\\lambda/2)$, and the resulting value (~1.119 bits) sits strictly between the lesson's printed $\\lambda=0.4$ (1.278 bits) and $\\lambda=0.8$ (1.029 bits) table entries, confirming the monotonic decrease the data-processing inequality demands.",
    whyWrong: [
      "Using the diagonal entries (0.5, 0.5) as if they were the joint state's eigenvalues ignores the coherences between $|00\\rangle$ and $|11\\rangle$. It gives $S(AB') = 1$ for every $\\lambda$, which is only correct in the fully-dephased limit $\\lambda=1$, not at $\\lambda = 0.6$.",
    ],
  },
};
