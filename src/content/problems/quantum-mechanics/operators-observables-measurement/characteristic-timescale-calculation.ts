import type { NumericProblem } from "@/lib/problems/types";

export const characteristicTimescaleCalculation: NumericProblem = {
  meta: {
    slug: "characteristic-timescale-calculation",
    title: "Computing a Characteristic Evolution Timescale",
    course: "operators-observables-measurement",
    lesson: "quantum-mechanics/operators-observables-measurement/the-energy-time-uncertainty-relation",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["energy-time-uncertainty"],
    prerequisites: ["quantum-mechanics/operators-observables-measurement/the-energy-time-uncertainty-relation"],
  },
  question: {
    type: "numeric",
    prompt: "An observable $A$ has spread (standard deviation) $\\Delta A = 2$, and its mean $\\langle A\\rangle$ changes at the rate $|d\\langle A\\rangle/dt| = 3$. Find its characteristic evolution timescale $\\Delta t_A$.",
    inputHint: "a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.666667,
    tolerance: 0.001,
    incorrectFeedback: "$\\Delta t_A = \\Delta A / |d\\langle A\\rangle/dt|$ directly.",
    nearMisses: [
      { value: 1.5, tolerance: 0.002, feedback: "That is the ratio the other way up. The timescale is the spread divided by the rate: how long the rate needs to move $\\langle A\\rangle$ by one spread." },
      { value: 6, feedback: "6 multiplies the two. A time comes from dividing a spread by a rate of change." },
    ],
  },
  hints: [
    { text: "The timescale answers how long the observable needs before it has moved by about its own spread, so the spread and the rate play different roles in it." },
    { text: "Track units. $\\Delta A$ carries $A$'s units; $|d\\langle A\\rangle/dt|$ carries $A$ per unit time. Arrange the two so only a time survives." },
    { text: "Treat it like a journey: the spread is the distance to be covered and the rate of the mean is the speed. Write the time for that journey before you put in numbers." },
  ],
  solution: {
    steps: [{ description: "$\\Delta t_A = \\dfrac{\\Delta A}{|d\\langle A\\rangle/dt|} = \\dfrac{2}{3} \\approx 0.6667$." }],
    finalAnswer: "$\\Delta t_A \\approx 0.6667$",
  },
  explanation: {
    correctIdea: "This is the time the mean, moving at its present rate, needs to shift by one spread, which is roughly when the change stands out from the scatter of single measurement results.",
    whyCorrect: "Direct substitution into the definition.",
    whyWrong: ["Multiplying instead of dividing (getting 6 instead of 0.667) inverts the relationship between spread, rate, and timescale."],
  },
};
