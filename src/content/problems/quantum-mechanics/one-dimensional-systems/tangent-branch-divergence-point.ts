import type { NumericProblem } from "@/lib/problems/types";

export const tangentBranchDivergencePoint: NumericProblem = {
  meta: {
    slug: "tangent-branch-divergence-point",
    title: "Where the First Tangent Branch Diverges",
    course: "one-dimensional-systems",
    lesson: "quantum-mechanics/one-dimensional-systems/the-finite-square-well-setting-up-the-equation",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["finite-square-well", "transcendental-equation"],
    prerequisites: ["quantum-mechanics/one-dimensional-systems/the-finite-square-well-setting-up-the-equation"],
  },
  question: {
    type: "numeric",
    prompt: "For a finite well with half-width $a = 2$, the even-parity condition $k\\tan(ka) = \\kappa$ has a first branch, the one nearest $k = 0$, that shoots off to infinity. At what value of $k$ does it do so?",
    inputHint: "a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.785398,
    tolerance: 0.001,
    incorrectFeedback: "tan blows up first at $ka = \\pi/2$. Solve that for $k$, with $a = 2$.",
    nearMisses: [
      { value: Math.PI / 2, tolerance: 0.002, feedback: "That is $\\pi/2$ itself, the value of $ka$ at the divergence. Divide by the half-width $a = 2$ to isolate $k$." },
      { value: Math.PI / 8, tolerance: 0.002, feedback: "You used the full width 4 rather than the half-width. The condition is stated in terms of a, which the prompt gives as 2." },
    ],
  },
  hints: [
    { text: "The left side can only become infinite through the tangent. Find the first positive angle $\\theta$ at which $\\tan\\theta$ has no finite value." },
    { text: "The angle in this condition is $\\theta = ka$. Set that product equal to the angle you found." },
    { text: "Solve the equation for $k$, using $a=2$ as it stands: it is already the half-width." },
  ],
  solution: {
    steps: [{ description: "$k = \\dfrac{\\pi}{2a} = \\dfrac{\\pi}{4} \\approx 0.7854$." }],
    finalAnswer: "$k \\approx 0.7854$",
  },
  explanation: {
    correctIdea: "At $ka=\\pi/2$ the cosine inside the well reaches its first zero exactly at the wall, a shape that only infinitely high walls can force, so no finite decay rate $\\kappa$ can match it.",
    whyCorrect: "Direct substitution into $ka = \\pi/2$.",
    whyWrong: ["Using $a = 2$ as if it were the full width (rather than the half-width already specified) would give a different, incorrect divergence point."],
  },
};
