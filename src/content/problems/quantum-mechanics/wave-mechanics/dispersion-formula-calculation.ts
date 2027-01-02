import type { NumericProblem } from "@/lib/problems/types";

export const dispersionFormulaCalculation: NumericProblem = {
  meta: {
    slug: "dispersion-formula-calculation",
    title: "Wave Packet Spreading Over Time",
    course: "wave-mechanics",
    lesson: "quantum-mechanics/wave-mechanics/wave-packet-dynamics-and-dispersion",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["dispersion", "wave-packet"],
    prerequisites: ["quantum-mechanics/wave-mechanics/wave-packet-dynamics-and-dispersion"],
  },
  question: {
    type: "numeric",
    prompt: "A free-particle Gaussian packet starts with position spread $\\sigma_0 = 1$, where $\\sigma$ is the standard deviation of the position probability density (natural units, $\\hbar = m = 1$). Find $\\sigma(t)$ at $t = 4$.",
    inputHint: "a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 2.236068,
    tolerance: 0.001,
    incorrectFeedback: "$\\sigma(t)^2 = \\sigma_0^2 + (t/(2\\sigma_0))^2$. Substitute $\\sigma_0=1$, $t = 4$, then take the square root at the end.",
    nearMisses: [
      { value: 5, tolerance: 0.005, feedback: "5 is $\\sigma(4)^{2}$, the sum before the square root." },
      { value: 2, feedback: "2 is the spreading term $t/(2\\sigma_{0})$ on its own. The widths add in quadrature with the initial $\\sigma_{0}$, so the total exceeds 2." },
      { value: 3, feedback: "3 adds $\\sigma_{0}$ and the spreading term directly. They combine in quadrature, not linearly." },
    ],
  },
  hints: [
    { text: "A free packet spreads because its momentum components travel at different speeds. Look for the spreading law that gives $\\sigma(t)^2$ from $\\sigma_0$ and $t$." },
    { text: "The law adds in quadrature: $\\sigma(t)^2 = \\sigma_0^2 + \\left(\\hbar t/(2m\\sigma_0)\\right)^2$. Work out the second term with $\\hbar = m = 1$, $\\sigma_0 = 1$ and $t = 4$." },
    { text: "Add $\\sigma_0^2$ to that term. The sum is the width squared, so one more operation turns it into the width." },
  ],
  solution: {
    steps: [
      { description: "A free Gaussian packet spreads as $\\sigma(t)^2 = \\sigma_0^2 + \\left(\\hbar t/(2m\\sigma_0)\\right)^2$." },
      { description: "$\\sigma(4)^2 = 1^2 + \\left(\\dfrac{4}{2\\times1}\\right)^{\\!2} = 1+4 = 5$." },
      { description: "Take the square root.", latex: "\\sigma(4) = \\sqrt5 \\approx 2.236" },
    ],
    finalAnswer: "$\\sigma(4) \\approx 2.236$",
  },
  explanation: {
    correctIdea: "A free-particle packet's width squared grows quadratically in time, so the width itself grows linearly at late times and eventually dominates the initial width.",
    whyCorrect: "Direct substitution into the derived dispersion formula.",
    whyWrong: ["Forgetting to add $\\sigma_0^2$ (reporting just the second term's square root, $\\sqrt{4}=2$) omits the packet's own initial width."],
  },
};
