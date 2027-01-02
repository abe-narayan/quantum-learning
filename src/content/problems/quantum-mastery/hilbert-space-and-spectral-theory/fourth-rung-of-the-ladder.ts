import { infiniteSquareWellEnergyLevel } from "@/lib/quantum/potentials";
import type { NumericProblem } from "@/lib/problems/types";

const E3 = infiniteSquareWellEnergyLevel(3, 2);

export const fourthRungOfTheLadder: NumericProblem = {
  meta: {
    slug: "fourth-rung-of-the-ladder",
    title: "The Third Rung, Checked Four Ways",
    course: "hilbert-space-and-spectral-theory",
    lesson: "quantum-mastery/hilbert-space-and-spectral-theory/capstone-what-rigor-buys-you",
    difficulty: "master",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["capstone", "infinite-well", "synthesis"],
    prerequisites: ["quantum-mastery/hilbert-space-and-spectral-theory/capstone-what-rigor-buys-you"],
  },
  question: {
    type: "numeric",
    prompt:
      "For the infinite well with half-width $a = 1$ (natural units), compute $E_3 = n^2\\pi^2/(8a^2)$ at $n = 3$. The four columns of the lesson's table agree on this number, the numerical one to within 0.04%.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: E3,
    tolerance: 0.01,
    incorrectFeedback: "Use $E_n=n^2\\pi^2/(8a^2)$ directly with $n = 3$, $a = 1$.",
    nearMisses: [
      { value: Math.PI ** 2 / 8, tolerance: 0.01, feedback: "That is $E_1$, the ground level. The question asks for $n = 3$, and the level index enters the formula squared." },
      { value: (9 * Math.PI ** 2) / 32, tolerance: 0.01, feedback: "That substitutes the full width 2a where the formula wants the half-width a. This course uses a throughout." },
      { value: 9, feedback: "9 is $n^2$. It still has to be multiplied by $\\pi^2/(8a^2)$." },
    ],
  },
  hints: [
    { text: "Put $n = 3$ and $a = 1$ into the formula. Nothing else in it is unknown." },
    { text: "Square the level index and the half-width before multiplying." },
    { text: "What remains is $n^2$ times $\\pi^2$, divided by 8. Take $\\pi^2$ to at least four decimals, then multiply and divide." },
  ],
  solution: {
    steps: [
      { description: "Substitute $n = 3$, $a = 1$ into the formula.", latex: "E_3=\\frac{3^2\\pi^2}{8\\cdot1^2}=\\frac{9\\pi^2}{8}" },
      { description: "Evaluate numerically.", latex: "E_3\\approx11.1033" },
    ],
    finalAnswer: "$E_3 \\approx 11.1033$ (natural units).",
  },
  explanation: {
    correctIdea:
      "The wave function must vanish at both walls, so the $n = 3$ state fits three half-wavelengths into the width $2a$. That gives $k = 3\\pi/(2a)$, and the energy $k^2/2$ grows as $n^2$.",
    whyCorrect: "The direct ODE solution, the resolvent pole and the Sturm-Liouville grid calculation all give this value, and the spectral-theorem sum returns it because it was put in. So the four checks of this number are not four independent derivations.",
    whyWrong: [
      "Using the full width (2a) in place of the half-width a in the formula gives a different, smaller number. The boxed formula throughout this course uses the half-width consistently.",
    ],
  },
};
