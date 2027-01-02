import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const higherFrequencyLowerOccupation: MultipleChoiceProblem = {
  meta: {
    slug: "higher-frequency-lower-occupation",
    title: "Does Higher Qubit Frequency Help or Hurt Thermal Noise?",
    course: "control-and-readout",
    lesson: "quantum-hardware/control-and-readout/cryogenic-systems",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["cryogenics"],
    prerequisites: ["quantum-hardware/control-and-readout/cryogenic-systems"],
  },
  question: {
    type: "multiple-choice",
    prompt: "At a fixed temperature, does increasing the qubit's transition frequency $\\omega$ make thermal photon occupation $\\bar{n}$ larger or smaller?",
    options: [
      { id: "a", text: "Smaller: raising $\\omega$ raises the ratio $\\hbar\\omega/k_BT$, so the exponential in the denominator grows" },
      { id: "b", text: "Larger: a higher-frequency mode carries more energy per photon, so it holds more thermal energy" },
      { id: "c", text: "No effect: $\\bar{n}$ is set by the fridge temperature alone, with $\\omega$ fixing only the qubit's gate speed" },
      { id: "d", text: "Smaller: $\\bar{n}$ falls because a higher-frequency photon leaks away into the fridge's cold stages faster" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Energy per photon is not occupation. $\\bar{n}$ counts photons, and at temperature $T$ a typical thermal fluctuation supplies energy of order $k_BT$. Compare that with the cost $\\hbar\\omega$ of a single photon.",
      c: "$\\bar{n}$ depends on $\\omega$ and $T$ together, through the single ratio $\\hbar\\omega/k_BT$. Holding $T$ fixed and moving $\\omega$ moves $\\bar{n}$.",
      d: "Right direction, wrong reason. How fast a photon leaks away is a rate. $\\bar{n}$ is the average number present in equilibrium, where the cold surroundings both take photons and supply them. Look at where $\\omega$ sits in the formula for $\\bar{n}$.",
    },
    defaultIncorrectFeedback: "Raising $\\omega$ raises $\\hbar\\omega/k_BT$, which makes $\\exp(\\hbar\\omega/k_BT)$ larger, which makes $\\bar n = 1/(\\exp(\\hbar\\omega/k_BT) - 1)$ smaller.",
  },
  hints: [
    { text: "$\\bar n = 1/(\\exp(\\hbar\\omega/k_BT) - 1)$." },
    { text: "Increasing $\\omega$ at fixed $T$ increases the exponent $\\hbar\\omega/k_BT$." },
    { text: "That exponent sits in the denominator, so watch which way a larger denominator moves the fraction." },
  ],
  solution: {
    steps: [{ description: "Increasing $\\omega$ at fixed $T$ increases $\\hbar\\omega/k_BT$, which increases $\\exp(\\hbar\\omega/k_BT)$ and so decreases $\\bar n = 1/(\\exp(\\hbar\\omega/k_BT) - 1)$. Higher-frequency modes are harder to populate thermally." }],
    finalAnswer: "$\\bar{n}$ gets smaller: raising $\\omega$ at fixed $T$ grows the exponential in the denominator of $\\bar n = 1/(\\exp(\\hbar\\omega/k_BT) - 1)$.",
  },
  explanation: {
    correctIdea: "Thermal occupation is set by the ratio $\\hbar\\omega/k_BT$, so at fixed temperature a higher-frequency mode is quieter, not noisier.",
    whyCorrect: "In the Bose-Einstein formula $\\omega$ appears only inside $\\exp(\\hbar\\omega/k_BT)$, which sits in the denominator. Raising $\\omega$ at fixed $T$ therefore drives that denominator up and $\\bar{n}$ down: a higher-frequency mode is one the bath can afford to populate less often.",
    whyWrong: [
      { optionId: "b", text: "Trades occupation for energy per photon. A costlier photon is one the bath supplies less often." },
      { optionId: "c", text: "Drops $\\omega$ from the formula. It appears there alongside $T$, in the ratio $\\hbar\\omega/k_BT$." },
      { optionId: "d", text: "Lands on the right direction through a decay-rate argument. $\\bar{n}$ is a steady-state occupation, not a rate, and the Bose-Einstein formula reaches it with no reference to how fast excitations leave." },
    ],
  },
};
