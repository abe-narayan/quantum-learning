import type { NumericProblem } from "@/lib/problems/types";

export const classicalSumComparison: NumericProblem = {
  meta: {
    slug: "classical-sum-comparison",
    title: "The Classical Prediction, For Comparison",
    course: "classical-to-quantum",
    lesson: "quantum-mechanics/classical-to-quantum/from-classical-to-quantum-probability",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["interference", "probability"],
    prerequisites: ["quantum-mechanics/classical-to-quantum/from-classical-to-quantum-probability"],
  },
  question: {
    type: "numeric",
    prompt:
      "Two amplitudes, $\\psi_1=0.3$ and $\\psi_2=0.3e^{i2\\pi/3}$, combine at a detector. Compute the classical prediction $|\\psi_1|^2+|\\psi_2|^2$: the answer ordinary probability theory would give if the two paths never interfered.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: 0.18,
    tolerance: 0.005,
    incorrectFeedback: "The classical prediction ignores relative phase entirely: square each magnitude and add, with no cross term.",
    nearMisses: [
      { value: 0.09, feedback: "0.09 is one path on its own, $|\\psi_{1}|^{2}$, and it is also the quantum value $|\\psi_{1}+\\psi_{2}|^{2}$, which includes the interference cross term. The classical prediction adds the squared magnitudes of both paths, with no cross term." },
      { value: 0.6, feedback: "0.6 adds the magnitudes rather than their squares. Probabilities come from squared magnitudes." },
      { value: 0.36, feedback: "0.36 is $(0.3+0.3)^{2}$, the quantum sum if the phase were dropped. With the $2\\pi/3$ phase the quantum answer is 0.09, and the classical prediction asked for here never sums amplitudes at all." },
    ],
  },
  hints: [
    { text: "\"Classical\" here means ordinary probability theory, which adds the chances of the two paths and has nowhere to put a relative phase." },
    { text: "Convert each amplitude into the probability its own path would carry alone, then add those two numbers. No cross term appears anywhere." },
    { text: "A magnitude is unchanged by the phase factor attached to it, so both paths contribute equally. Square each one before adding, not after." },
  ],
  solution: {
    steps: [
      { description: "Each amplitude has the same magnitude, 0.3.", latex: "|\\psi_1|^2 = |\\psi_2|^2 = 0.09" },
      { description: "Add them.", latex: "0.09+0.09 = 0.18" },
    ],
    finalAnswer: "$0.18$",
  },
  explanation: {
    correctIdea: "The classical prediction never depends on relative phase, only on the individual magnitudes.",
    whyCorrect: "Both amplitudes have magnitude 0.3 regardless of the phase $e^{i2\\pi/3}$ attached to $\\psi_{2}$.",
    whyWrong: ["The quantum answer is 0.09, because there the phase drives interference, and the gap between the two numbers is the interference effect itself."],
  },
};
