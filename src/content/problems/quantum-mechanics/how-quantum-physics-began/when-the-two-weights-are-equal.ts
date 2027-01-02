import type { NumericProblem } from "@/lib/problems/types";

/* After this time the living cat has weight 1/8. */
const MINUTES = 90;
const WEIGHT = 1 / 8;

export const whenTheTwoWeightsAreEqual: NumericProblem = {
  meta: {
    slug: "when-the-two-weights-are-equal",
    title: "When the Two Weights Are Equal",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/schrodingers-cat-and-measurement",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["half-life", "schrodingers-cat", "superposition"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/schrodingers-cat-and-measurement"],
  },
  question: {
    type: "numeric",
    prompt:
      "A box like Schrödinger's holds one unstable atom. 90 minutes after the box was closed, the part of the joint state with the living cat has the weight 1/8. How many minutes after the box was closed did the two parts have equal weights?",
    inputHint: "in minutes",
  },
  answer: {
    type: "numeric",
    value: MINUTES / Math.log2(1 / WEIGHT),
    tolerance: 0.1,
    incorrectFeedback:
      "First say what the weights are when they are equal, and what that moment is called for an unstable atom. Then use the 1/8 to find it.",
    nearMisses: [
      { value: 45, feedback: "That is half of 90 minutes. The weight does not fall along a straight line. Count how many halvings lead from 1 to 1/8." },
      { value: 11.25, feedback: "You divided 90 minutes by 8. The weight 1/8 is reached by halving three times, not in eight equal steps." },
      { value: 22.5, feedback: "You counted four halvings. Going from 1 to 1/2, 1/4 and 1/8 takes three." },
      { value: 51.43, feedback: "That is where a straight line from 1 down to 1/8 passes 1/2. The weight falls by equal factors in equal times, not by equal amounts." },
      { value: 270, feedback: "You multiplied by three. The 90 minutes already contain all three halvings." },
    ],
  },
  hints: [
    { text: "The two weights add up to 1. What is each of them when they are equal?" },
    { text: "The weight of the living cat falls from 1 to 1/2 in one half-life, and it halves again in each half-life after that." },
    { text: "How many halvings lead from 1 to 1/8? They took 90 minutes together." },
  ],
  solution: {
    steps: [
      { description: "The weights add up to 1, so they are equal when each is $\\tfrac12$. That happens after one half-life $T$." },
      { description: "Write the weight 1/8 as repeated halving:", latex: "\\tfrac18 = \\left(\\tfrac12\\right)^{3}" },
      { description: "So 90 minutes are three half-lives:", latex: "T = \\frac{90\\text{ min}}{3} = 30\\text{ min}" },
    ],
    finalAnswer: "The weights were equal 30 minutes after the box was closed.",
  },
  explanation: {
    correctIdea: "The two parts have equal weights at exactly one moment, one half-life after the start.",
    whyCorrect:
      "With $T = 30$ minutes the weight of the living cat is 1/2 at 30 minutes, 1/4 at 60 minutes and 1/8 at 90 minutes, as given. Before 30 minutes the living cat has the larger weight, and afterwards the dead one.",
    whyWrong: [
      "45 minutes assumes that the weight falls steadily. At 45 minutes it is already $\\left(\\tfrac12\\right)^{1.5} = 0.35$.",
      "11.25 minutes takes 1/8 as an eighth of the time.",
    ],
  },
};
