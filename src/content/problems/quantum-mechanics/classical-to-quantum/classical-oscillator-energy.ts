import type { NumericProblem } from "@/lib/problems/types";

export const classicalOscillatorEnergy: NumericProblem = {
  meta: {
    slug: "classical-oscillator-energy",
    title: "Total Energy of a Particle at x=2, p=6",
    course: "classical-to-quantum",
    lesson: "quantum-mechanics/classical-to-quantum/classical-states-and-observables",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["classical-mechanics", "phase-space"],
    prerequisites: ["quantum-mechanics/classical-to-quantum/classical-states-and-observables"],
  },
  question: {
    type: "numeric",
    prompt:
      "A classical particle of mass $m=3$ has state $x=2, p=6$, moving under potential $V(x)=x^2$. Find its total energy $E(x,p) = \\frac{p^2}{2m} + V(x)$.",
    inputHint: "a number",
  },
  answer: {
    type: "numeric",
    value: 10,
    tolerance: 0.01,
    incorrectFeedback: "Compute $p^{2}/(2m)$ and $V(x) = x^{2}$ separately, then add them.",
    nearMisses: [
      { value: 40, feedback: "40 is $p^{2} + x^{2}$, with the kinetic term never divided by 2m. With $m = 3$ the kinetic energy is 36/6 = 6." },
      { value: 16, feedback: "16 divides $p^{2}$ by $m$ but not by 2m. The kinetic term is $p^{2}/(2m)$." },
      { value: 6, feedback: "6 is the kinetic energy alone. The total also includes $V(x) = x^{2}$." },
    ],
  },
  hints: [
    { text: "Kinetic energy is $p^{2}/(2m)$; here $p = 6$, $m = 3$." },
    { text: "Potential energy is $V(x) = x^{2}$; here $x = 2$." },
    { text: "Add the two contributions." },
  ],
  solution: {
    steps: [
      { description: "Kinetic energy.", latex: "\\frac{p^2}{2m} = \\frac{36}{6} = 6" },
      { description: "Potential energy.", latex: "V(x) = 2^2 = 4" },
      { description: "Total energy.", latex: "E = 6 + 4 = 10" },
    ],
    finalAnswer: "$E = 10$",
  },
  explanation: {
    correctIdea: "A classical observable is a function evaluated at the known state, with no probability involved.",
    whyCorrect: "Both terms are determined once x and p are known, so a classical observable's value carries no ambiguity.",
    whyWrong: ["Forgetting to divide $p^{2}$ by 2m, or squaring $x$ incorrectly, are the most common arithmetic slips here."],
  },
};
