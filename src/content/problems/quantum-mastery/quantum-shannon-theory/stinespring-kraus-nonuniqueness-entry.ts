import type { NumericProblem } from "@/lib/problems/types";

export const stinespringKrausNonuniquenessEntry: NumericProblem = {
  meta: {
    slug: "stinespring-kraus-nonuniqueness-entry",
    title: "A Rotated Kraus Operator from Environment-Basis Freedom",
    course: "quantum-shannon-theory",
    lesson: "quantum-mastery/quantum-shannon-theory/stinespring-dilation-and-channel-purification",
    difficulty: "intermediate",
    estimatedMinutes: 8,
    problemType: "numeric",
    tags: ["stinespring-dilation", "kraus-nonuniqueness", "amplitude-damping"],
    prerequisites: ["quantum-mastery/quantum-shannon-theory/stinespring-dilation-and-channel-purification"],
  },
  question: {
    type: "numeric",
    prompt:
      "Amplitude damping with $\\gamma=0.4$ has $K_0=\\mathrm{diag}(1, \\sqrt{0.6})$ and $K_1=\\begin{pmatrix}0&\\sqrt{0.4}\\\\0&0\\end{pmatrix}$. Rotating the environment readout basis by the Hadamard unitary $W=\\frac{1}{\\sqrt{2}}\\begin{pmatrix}1&1\\\\1&-1\\end{pmatrix}$ gives $K_0' = (K_0+K_1)/\\sqrt{2}$. What is the (row 0, column 1) entry of $K_0'$?",
    inputHint: "as a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.447,
    tolerance: 0.002,
    incorrectFeedback:
      "$K_0$ has a (0,1) entry of 0 (it's diagonal), and $K_1$ has a (0,1) entry of $\\sqrt{0.4}$. Add those two entries and divide the sum by $\\sqrt{2}$.",
    nearMisses: [
      { value: Math.sqrt(0.4), tolerance: 0.002, feedback: "That skips W's $1/\\sqrt{2}$ normalization. Each row of W carries it, so the mixed Kraus operator is $(K_0+K_1)/\\sqrt{2}$." },
      { value: 0, feedback: "0 is $K_0$'s own (0,1) entry. $K_1$ contributes there, and the rotation mixes the two." },
      { value: 0.2, feedback: "0.2 is the square of the entry, the kind of number a probability would use. The question asks for the entry itself: $K_1$ holds $\\sqrt{0.4}$, and the rotation divides it by $\\sqrt{2}$." },
    ],
  },
  hints: [
    { text: "$K_0 = \\mathrm{diag}(1, \\sqrt{0.6})$ is diagonal, so its (0,1) entry is exactly 0." },
    { text: "$K_1$ is strictly off-diagonal, so read its (0,1) entry straight off the matrix given in the prompt." },
  ],
  solution: {
    steps: [
      { description: "$K_0$'s $(0,1)$ entry is $0$ ($K_0$ is diagonal); $K_1$'s $(0,1)$ entry is $\\sqrt{0.4}\\approx0.632456$." },
      { description: "$K_0' = (K_0+K_1)/\\sqrt2$, so its $(0,1)$ entry is $(0+\\sqrt{0.4})/\\sqrt2 = \\sqrt{0.2}$." },
      { description: "$\\sqrt{0.2}\\approx0.447214$." },
    ],
    finalAnswer: "The (0,1) entry of $K_0'$ is approximately 0.447.",
  },
  explanation: {
    correctIdea:
      "Rotating the environment's readout basis by a unitary $W$ mixes the original Kraus operators linearly, $K_i' = \\sum_j W_{ij} K_j$. The result is a different-looking set of matrices that describes the identical physical channel, since it comes from the same joint unitary U and the same fixed environment state, read out in a different basis.",
    whyCorrect:
      "This is a direct entry-by-entry computation of $K_0' = (K_0+K_1)/\\sqrt{2}$ from the non-uniqueness relation $K_i' = \\sum_j W_{ij} K_j$ with $W$ the Hadamard matrix.",
    whyWrong: [
      "Using $K_0$ alone (ignoring $K_1$'s contribution) misses that the (0,1) entry comes entirely from $K_1$, since $K_0$ is diagonal and contributes 0 there.",
      "Forgetting the $1/\\sqrt{2}$ normalization from W's rows gives $\\sqrt{0.4}$ instead of $\\sqrt{0.2}$, off by a factor of $\\sqrt{2}$.",
    ],
  },
};
