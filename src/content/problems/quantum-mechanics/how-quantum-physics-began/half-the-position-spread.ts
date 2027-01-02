import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const halfThePositionSpread: MultipleChoiceProblem = {
  meta: {
    slug: "half-the-position-spread",
    title: "Half the Spread in Position",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/the-uncertainty-principle",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "multiple-choice",
    tags: ["uncertainty", "position-momentum"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/the-uncertainty-principle"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "An electron is in a state with the smallest product the uncertainty principle allows, $\\Delta x\\,\\Delta p = \\hbar/2$. You then prepare electrons with half that $\\Delta x$. What can you say about their $\\Delta p$?",
    options: [
      { id: "a", text: "It is half as large as before, because the electron is in a smaller region." },
      { id: "b", text: "It is the same as before, because only the position was changed." },
      { id: "c", text: "It is at least twice as large as before." },
      { id: "d", text: "It is exactly twice as large as before, whatever the shape of the new state." },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "c",
    optionFeedback: {
      a: "Then both factors would be halved, and the product would be a quarter of its old value. Compare that with the smallest value allowed.",
      b: "Then the product would be half of $\\hbar/2$. Is a product that small allowed?",
      d: "The factor of two is right for the smallest possible value. Look at the sign in the relation again: is it an equals sign?",
    },
    defaultIncorrectFeedback: "Put half the old $\\Delta x$ into $\\Delta x\\,\\Delta p \\ge \\hbar/2$ and see what is left for $\\Delta p$.",
  },
  hints: [
    { text: "The product started at its smallest allowed value. Think about what happens to it when one factor shrinks." },
    { text: "Solve the relation for the momentum spread: $\\Delta p \\ge \\hbar/(2\\,\\Delta x)$." },
    { text: "The relation gives a lower limit. Ask whether a state may lie above it." },
  ],
  solution: {
    steps: [
      { description: "Before the change, the momentum spread was", latex: "\\Delta p = \\frac{\\hbar}{2\\,\\Delta x}" },
      { description: "With half the position spread, the relation requires", latex: "\\Delta p_{\\text{new}} \\ge \\frac{\\hbar}{2\\,(\\Delta x/2)} = 2\\,\\Delta p" },
      { description: "Only a state shaped like a bell curve reaches this value. For any other shape the spread is larger." },
    ],
    finalAnswer: "The new $\\Delta p$ is at least twice as large as before.",
  },
  explanation: {
    correctIdea: "Halving $\\Delta x$ doubles the smallest possible $\\Delta p$.",
    whyCorrect:
      "The product cannot fall below $\\hbar/2$. When one factor is halved, the other must at least double to make up for it.",
    whyWrong: [
      { optionId: "a", text: "Makes the product four times smaller than the limit allows." },
      { optionId: "b", text: "Treats the two spreads as independent, which would put the product below the limit." },
      { optionId: "d", text: "Reads the relation as an equation. It is a lower limit, and most states lie above it." },
    ],
  },
};
