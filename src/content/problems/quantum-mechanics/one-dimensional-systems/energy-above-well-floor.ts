import type { NumericProblem } from "@/lib/problems/types";

export const energyAboveWellFloor: NumericProblem = {
  meta: {
    slug: "energy-above-well-floor",
    title: "Energy Above the Well's Floor",
    course: "one-dimensional-systems",
    lesson: "quantum-mechanics/one-dimensional-systems/solving-the-finite-well-numerically",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["finite-square-well", "numerical-methods"],
    prerequisites: ["quantum-mechanics/one-dimensional-systems/solving-the-finite-well-numerically"],
  },
  question: {
    type: "numeric",
    prompt: "For a finite well of half-width $a = 1$ and depth $V_{0} = 5$ (natural units, $V = 0$ outside), the ground state has $E \\approx -4.2964$, measured from the $V = 0$ level outside. How far above the well's floor does the state sit?",
    inputHint: "a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.703607,
    tolerance: 0.001,
    incorrectFeedback: "The floor of the well is at $V = -V_0$. The height above the floor is the state's energy minus the floor's energy. Watch the signs.",
    nearMisses: [
      { value: -4.2964, tolerance: 0.001, feedback: "That is E measured from the top of the well, where $V = 0$ outside. Adding $V_{0}$ re-references it to the well's floor." },
      { value: 9.2964, tolerance: 0.001, feedback: "The sign slipped: $E$ is negative, so $E + V_{0}$ is smaller than $V_{0}$, not larger." },
    ],
  },
  hints: [
    { text: "Two different zero-points are in play: the quoted $E$ is measured against the potential outside the well, while the well's floor sits a depth $V_0$ lower." },
    { text: "To express the energy above the floor, take the state's energy relative to the floor's potential value rather than relative to the outside." },
    { text: "$E$ is negative and $V_0$ is positive, so keep the sign of $E$ when you combine them. The result must be a positive number smaller than $V_0$." },
  ],
  solution: {
    steps: [{ description: "$E+V_0 \\approx -4.2964+5 = 0.7036$." }],
    finalAnswer: "$\\approx 0.7036$",
  },
  explanation: {
    correctIdea: "Only energy differences are physical: taking the well's floor as zero instead of the outside shifts every energy up by $V_0$, and measured that way the ground state can be compared with the infinite well's $E_1$.",
    whyCorrect: "The floor lies at $-V_0$ on the original scale, so the height above it is $E-(-V_0)=E+V_0$.",
    whyWrong: ["Comparing $E\\approx-4.2964$ directly to the infinite well's $E_1\\approx1.2337$ sets side by side numbers measured from two different zero points. Shift to a common reference, the well's floor, first."],
  },
};
