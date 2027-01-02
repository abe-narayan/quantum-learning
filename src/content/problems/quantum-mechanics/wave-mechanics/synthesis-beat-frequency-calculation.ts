import type { NumericProblem } from "@/lib/problems/types";

export const synthesisBeatFrequencyCalculation: NumericProblem = {
  meta: {
    slug: "synthesis-beat-frequency-calculation",
    title: "Beat Frequency of a Superposition",
    course: "wave-mechanics",
    lesson: "quantum-mechanics/wave-mechanics/wave-mechanics-challenge",
    difficulty: "intermediate",
    estimatedMinutes: 8,
    problemType: "numeric",
    tags: ["synthesis", "superposition", "infinite-square-well"],
    prerequisites: ["quantum-mechanics/wave-mechanics/wave-mechanics-challenge"],
  },
  question: {
    type: "numeric",
    prompt: "An infinite well of width $L = 10$ (natural units, $\\hbar = m = 1$) holds an equal superposition of its $n = 1$ and $n = 2$ eigenstates. Find the beat angular frequency $\\omega_{\\text{beat}} = (E_2 - E_1)/\\hbar$.",
    inputHint: "a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.148044,
    tolerance: 0.001,
    incorrectFeedback: "First find $E_1$ and $E_2$ using $E_n = n^2\\pi^2/(2L^2)$, then subtract.",
    nearMisses: [
      { value: (5 * Math.PI ** 2) / 200, tolerance: 0.002, feedback: "That is $E_{2} + E_{1}$. The beat frequency comes from the gap between the levels, not their total." },
      { value: (4 * Math.PI ** 2) / 200, tolerance: 0.002, feedback: "That is $E_{2}$ alone. Subtract $E_{1}$ to get the gap that sets the oscillation." },
      { value: Math.PI ** 2 / 200, tolerance: 0.002, feedback: "That is $E_{1}$ alone. The beat frequency is $E_{2} - E_{1}$." },
    ],
  },
  hints: [
    { text: "A superposition of two energy eigenstates keeps a relative phase that winds at a rate set by the gap between the energies. So first find the two energies." },
    { text: "The infinite-well levels are $E_n = n^2\\pi^2\\hbar^2/(2mL^2)$. Write them for $n = 1$ and $n = 2$ with $\\hbar = m = 1$ and $L = 10$." },
    { text: "Subtract $E_1$ from $E_2$. Both carry the same factor in front of $n^2$, so you can subtract the two values of $n^2$ first and multiply by that factor afterwards." },
  ],
  solution: {
    steps: [
      { description: "With $\\hbar = m = 1$ and $L = 10$, the levels are $E_n = n^2\\pi^2/(2L^2) = n^2\\pi^2/200$." },
      { description: "$E_1 = \\dfrac{\\pi^2}{200} \\approx 0.04935$, $E_2 = \\dfrac{4\\pi^2}{200} \\approx 0.19739$." },
      { description: "$\\omega_{\\rm beat} = E_2-E_1 \\approx 0.19739 - 0.04935 = 0.14804$." },
    ],
    finalAnswer: "$\\omega_{\\rm beat} \\approx 0.1480$",
  },
  explanation: {
    correctIdea: "A superposition's probability density oscillates at a frequency set exactly by the energy gap between the two superposed levels.",
    whyCorrect: "The two terms carry phases $e^{-iE_1t}$ and $e^{-iE_2t}$. In $|\\psi|^2$ their cross term goes as $\\cos((E_2-E_1)t)$, so the density sloshes from side to side at that rate.",
    whyWrong: ["Using the sum $E_1+E_2$ instead of the difference $E_2-E_1$ confuses the average energy with the beat frequency, which depends on the energy gap, not the total."],
  },
};
