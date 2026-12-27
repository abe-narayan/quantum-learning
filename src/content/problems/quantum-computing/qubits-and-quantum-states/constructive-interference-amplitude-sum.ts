import { Complex } from "@/lib/quantum/complex";
import type { NumericProblem } from "@/lib/problems/types";

const alpha1 = new Complex(0.5);
const alpha2 = new Complex(0.5);
const combinedProbability = alpha1.add(alpha2).magnitudeSquared();

export const constructiveInterferenceAmplitudeSum: NumericProblem = {
  meta: {
    slug: "constructive-interference-amplitude-sum",
    title: "Two Paths to the Same Outcome",
    course: "qubits-and-quantum-states",
    lesson: "quantum-computing/qubits-and-quantum-states/quantum-states-and-state-vectors",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["interference", "amplitudes", "superposition"],
    prerequisites: ["quantum-computing/qubits-and-quantum-states/quantum-states-and-state-vectors"],
  },
  question: {
    type: "numeric",
    prompt:
      "Two paths lead to the same outcome, each with amplitude $\\alpha_1 = \\alpha_2 = \\frac12$ (apply $H$ to $|+\\rangle$ and look at the amplitude of $|0\\rangle$). Each path alone would give probability $\\frac14$. If the amplitudes add before you square, what is $|\\alpha_1+\\alpha_2|^2$?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: combinedProbability,
    tolerance: 0.01,
    incorrectFeedback: "Add the amplitudes before squaring; do not add the individual probabilities. If you answered 0.5, you used the classical rule of summing probabilities. Squaring the summed amplitude gives a larger number than that sum.",
    nearMisses: [
      { value: 0.5, feedback: "0.5 is the sum of the two individual probabilities, 1/4 + 1/4, the classical rule. Amplitudes are added first and squared afterwards, which is what produces interference." },
      { value: 0.25, feedback: "0.25 is what one path alone gives. The question asks what happens when both are present before the squaring." },
    ],
  },
  hints: [
    { text: "This question is testing the difference between two rules: adding probabilities and adding amplitudes. Decide which one the prompt asks for before computing anything." },
    { text: "Add the two amplitudes first, while they are still amplitudes. Each equals one half, so work out what their sum is." },
    { text: "Now square the summed amplitude. Compare the result with the sum of the two individual probabilities; coming out bigger is the signature of constructive interference." },
  ],
  solution: {
    steps: [
      { description: "Add the amplitudes before squaring.", latex: "\\alpha_1+\\alpha_2 = \\frac12+\\frac12 = 1" },
      { description: "Square the sum.", latex: "|\\alpha_1+\\alpha_2|^2 = 1^2 = 1" },
    ],
    finalAnswer: "$|\\alpha_1+\\alpha_2|^2 = 1$",
  },
  explanation: {
    correctIdea: "Squaring a sum of amplitudes is not the same as summing the individual squared probabilities: $|\\alpha_1+\\alpha_2|^2 \\neq |\\alpha_1|^2+|\\alpha_2|^2$ in general.",
    whyCorrect: "Here the combined value, 1, is larger than 1/4 + 1/4 = 1/2: the two amplitudes reinforced each other, constructive interference. This is the amplitude of $|0\\rangle$ after $H|+\\rangle$, so the outcome is certain.",
    whyWrong: [
      "Adding the individual probabilities (1/4+1/4=1/2) is exactly the classical-probability rule, which quantum amplitudes do not obey when combined before squaring.",
    ],
  },
};
