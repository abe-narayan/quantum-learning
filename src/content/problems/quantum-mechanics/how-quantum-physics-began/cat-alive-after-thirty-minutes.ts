import type { NumericProblem } from "@/lib/problems/types";
import { survivalChance } from "@/lib/quantum/halfLife";

export const catAliveAfterThirtyMinutes: NumericProblem = {
  meta: {
    slug: "cat-alive-after-thirty-minutes",
    title: "A Box with a Shorter Half-Life",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/schrodingers-cat-and-measurement",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["half-life", "schrodingers-cat", "probability"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/schrodingers-cat-and-measurement"],
  },
  question: {
    type: "numeric",
    prompt:
      "A box like Schrödinger's holds one atom with a half-life of 12 minutes. The box is opened 30 minutes after it was closed. What is the chance of finding the cat alive?",
    inputHint: "as a decimal between 0 and 1",
  },
  answer: {
    type: "numeric",
    value: survivalChance(30, 12),
    tolerance: 0.004,
    incorrectFeedback:
      "The cat is alive if the atom has not decayed. Find how many half-lives fit into the time, then halve the chance that many times.",
    nearMisses: [
      { value: 0.823, feedback: "That is the chance that the atom has decayed. The question asks for the other result." },
      { value: 17.7, feedback: "Right as a percentage. Enter it as a decimal between 0 and 1, so divide by 100." },
      { value: 0.758, feedback: "The fraction is upside down. The exponent is the time divided by the half-life, and here the time is the longer of the two." },
      { value: 0.1875, feedback: "That is halfway between 0.25 and 0.125. The chance falls by equal factors in equal times, not along a straight line, so use the exponent 2.5." },
      { value: 0.25, feedback: "That is the chance after two half-lives, 24 minutes. Six more minutes pass before the box is opened." },
      { value: 0.125, feedback: "That is the chance after three half-lives, 36 minutes. The box is opened before that." },
    ],
  },
  hints: [
    { text: "The cat is alive exactly when the atom has not decayed." },
    { text: "How many half-lives are 30 minutes? It does not have to be a whole number." },
    { text: "The chance of no decay is $\\left(\\tfrac12\\right)^{t/T}$. A half in the exponent is a square root." },
  ],
  solution: {
    steps: [
      { description: "Divide the time by the half-life:", latex: "\\frac{t}{T} = \\frac{30\\text{ min}}{12\\text{ min}} = 2.5" },
      { description: "Halve the chance 2.5 times. The last half step is a square root:", latex: "\\begin{aligned} P &= \\left(\\tfrac12\\right)^{2.5} \\\\ &= \\tfrac14\\times\\sqrt{0.5} \\\\ &= 0.177 \\end{aligned}" },
    ],
    finalAnswer: "The cat is found alive with a chance of 0.177, or about 18 in 100.",
  },
  explanation: {
    correctIdea: "The weight of the part with the living cat is the chance that the atom has not decayed, $\\left(\\tfrac12\\right)^{t/T}$.",
    whyCorrect:
      "Every 12 minutes the chance of no decay is halved. After 24 minutes it is 0.25 and after 36 minutes 0.125, so the value at 30 minutes lies between them.",
    whyWrong: [
      "0.823 is the chance that the atom has decayed and the cat is dead.",
      "0.1875 treats the fall between two half-lives as a straight line. The curve bends, so the true value is a little lower.",
    ],
  },
};
