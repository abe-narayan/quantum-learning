import type { NumericProblem } from "@/lib/problems/types";

export const complexModulus: NumericProblem = {
  meta: {
    slug: "complex-modulus",
    title: "The Modulus of a Complex Number",
    course: "mathematical-foundations",
    lesson: "quantum-mechanics/mathematical-foundations/complex-numbers-for-physics",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["complex-numbers", "modulus"],
    prerequisites: ["quantum-mechanics/mathematical-foundations/complex-numbers-for-physics"],
  },
  question: {
    type: "numeric",
    prompt: "What is $|3+4i|$, the modulus of $z=3+4i$?",
    inputHint: "a positive real number",
  },
  answer: {
    type: "numeric",
    value: 5,
    tolerance: 0.01,
    incorrectFeedback: "Remember $|z| = \\sqrt{z z^*} = \\sqrt{a^2 + b^2}$, not $a + b$.",
    nearMisses: [
      { value: 7, feedback: "7 adds the parts. The modulus is a distance in the plane, so it uses Pythagoras: square, add, then take the root." },
      { value: 25, feedback: "25 is $|z|^{2}$, the sum of the squares. Take its square root." },
    ],
  },
  hints: [
    { text: "The modulus formula is $|z| = \\sqrt{a^2 + b^2}$ for $z = a + bi$." },
    { text: "Here $a = 3$ and $b = 4$." },
    { text: "Square each of the two parts, add the squares, then take the square root of the sum." },
  ],
  solution: {
    steps: [
      { description: "Identify $a=3$, $b=4$." },
      { description: "Apply the modulus formula.", latex: "|z| = \\sqrt{a^2+b^2} = \\sqrt{9+16}" },
      { description: "Simplify.", latex: "|z| = \\sqrt{25} = 5" },
    ],
    finalAnswer: "$|3+4i| = 5$",
  },
  explanation: {
    correctIdea: "The modulus is the square root of $zz^*=a^2+b^2$, which is always real and non-negative.",
    whyCorrect: "$zz^* = (3+4i)(3-4i) = 9+16 = 25$, and $|z|=\\sqrt{25}=5$.",
    whyWrong: ["Adding $a+b = 7$ skips the squaring-and-square-root that defines modulus entirely."],
  },
};
