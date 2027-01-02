import type { NumericProblem } from "@/lib/problems/types";

const determinantMagnitude = 0.48;
const value = 1 - 2 * determinantMagnitude * determinantMagnitude;

export const purityBetweenTwoKnownValues: NumericProblem = {
  meta: {
    slug: "purity-between-two-known-values",
    title: "Reduced Purity for |ad−bc|=0.48",
    course: "entanglement-and-measurement",
    lesson: "quantum-computing/entanglement-and-measurement/capstone-analyzing-quantum-correlations",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["purity", "entanglement", "capstone"],
    prerequisites: ["quantum-computing/entanglement-and-measurement/capstone-analyzing-quantum-correlations"],
  },
  question: {
    type: "numeric",
    prompt:
      "A pure two-qubit state $a|00\\rangle+b|01\\rangle+c|10\\rangle+d|11\\rangle$ has a reduced state $\\rho_A$ for its first qubit. Using the identity $1-\\text{Tr}(\\rho_A^2)=2|ad-bc|^2$, find $\\text{Tr}(\\rho_A^2)$ for a state with $|ad-bc|=0.48$, and confirm it lies between the capstone lesson's $|\\psi\\rangle$ ($|ad-bc|\\approx0.458$, purity $0.58$) and a Bell state ($|ad-bc|=0.5$, purity $0.5$).",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.005,
    incorrectFeedback: "Watch the order of operations. The identity gives the impurity, twice the square of $|ad-bc|$, and the purity is 1 minus that. Two common slips: forgetting the factor of 2, or reporting the impurity itself instead of subtracting it from 1. A quick sanity check: your result should land strictly between the two purities quoted in the prompt.",
    nearMisses: [
      {
        value: 2 * determinantMagnitude * determinantMagnitude,
        feedback: "That is the impurity, $1 - \\mathrm{Tr}(\\rho_A^2)$. The identity leaves it on the left-hand side, so subtract it from 1 to get the purity itself.",
      },
      {
        value: 1 - determinantMagnitude * determinantMagnitude,
        feedback: "You dropped the factor of 2 in $2|ad-bc|^2$. With it, the impurity doubles and the purity falls into the 0.5-to-0.58 window the prompt asks you to check.",
      },
    ],
  },
  hints: [
    { text: "You are asked for the purity $\\mathrm{Tr}(\\rho_A^2)$, and the identity in the prompt relates that purity to the single number $|ad-bc|$ you were given. So the whole problem is: rearrange the identity to isolate the purity, then substitute." },
    { text: "Rearranged, the identity reads $\\mathrm{Tr}(\\rho_A^2) = 1 - 2|ad-bc|^2$. Square the given value, double it, and subtract from 1." },
    { text: "Before submitting, check the bracketing described in the prompt: a larger $|ad-bc|$ means more entanglement and therefore lower reduced purity, so your number must sit between the Bell state's purity and the capstone state's purity." },
  ],
  solution: {
    steps: [
      { description: "$2(0.48)^2 = 2(0.2304) = 0.4608$." },
      { description: "$\\text{Tr}(\\rho_A^2) = 1 - 0.4608 = 0.5392$." },
      { description: "This lies between the two quoted purities: $0.5 < 0.5392 < 0.58$." },
    ],
    finalAnswer: "$\\mathrm{Tr}(\\rho_A^2) = 0.5392$",
  },
  explanation: {
    correctIdea: "A larger $|ad-bc|$ means more entanglement, which leaves each qubit on its own more mixed. So 0.48, between 0.458 and 0.5, gives a purity between 0.58 and a Bell state's 0.5.",
    whyCorrect: "The purity $1-2|ad-bc|^2$ falls steadily as $|ad-bc|$ grows, so the three purities come in the reverse order of the three values of $|ad-bc|$.",
    whyWrong: ["Getting a value outside the 0.5-0.58 range would indicate an arithmetic error, since 0.48 sits strictly between 0.458 and 0.5 by construction."],
  },
};
