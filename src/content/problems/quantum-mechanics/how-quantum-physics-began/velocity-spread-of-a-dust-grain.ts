import type { NumericProblem } from "@/lib/problems/types";

export const velocitySpreadOfADustGrain: NumericProblem = {
  meta: {
    slug: "velocity-spread-of-a-dust-grain",
    title: "The Velocity Spread of a Dust Grain",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/the-uncertainty-principle",
    difficulty: "beginner",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["uncertainty", "position-momentum"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/the-uncertainty-principle"],
  },
  question: {
    type: "numeric",
    prompt:
      "A dust grain of mass $1.0\\times10^{-9}$ kg has a position spread of 1.0 micrometer. What is the smallest possible spread in its velocity? Use $\\hbar/2 = 5.27\\times10^{-35}$ J s and give the answer in units of $10^{-20}$ m/s.",
    inputHint: "in units of 10⁻²⁰ m/s, to one decimal",
  },
  answer: {
    type: "numeric",
    value: 5.27, // (5.27e-35 J s) / (1e-6 m) / (1e-9 kg), in units of 1e-20 m/s
    tolerance: 0.1,
    incorrectFeedback:
      "Divide $\\hbar/2$ by the position spread in meters to get the momentum spread, then divide by the mass. Check the powers of ten.",
    nearMisses: [
      { value: 10.5, tolerance: 0.15, feedback: "You used $\\hbar$ where the relation has $\\hbar/2$." },
      { value: 66.3, tolerance: 1, feedback: "You used $h$ where the relation has $h/4\\pi$." },
      { value: 33.1, tolerance: 0.5, feedback: "You used $h/2$. The symbol in the relation is $\\hbar$, which is $h/2\\pi$." },
      { value: 5.27e-20, tolerance: 2e-21, feedback: "That is the right velocity in m/s. The question asks for the number in front of $10^{-20}$ m/s." },
    ],
  },
  hints: [
    { text: "The relation is about momentum, so find the smallest spread in momentum first." },
    { text: "Use $\\Delta p \\ge \\hbar/(2\\,\\Delta x)$ with $\\Delta x$ in meters. One micrometer is $10^{-6}$ m." },
    { text: "Momentum is mass times velocity, so $\\Delta v = \\Delta p/m$." },
  ],
  solution: {
    steps: [
      { description: "The smallest spread in momentum:", latex: "\\begin{aligned} \\Delta p &= \\frac{5.27\\times10^{-35}\\text{ J s}}{1.0\\times10^{-6}\\text{ m}} \\\\ &= 5.27\\times10^{-29}\\text{ kg m/s} \\end{aligned}" },
      { description: "Divide by the mass:", latex: "\\begin{aligned} \\Delta v &= \\frac{5.27\\times10^{-29}\\text{ kg m/s}}{1.0\\times10^{-9}\\text{ kg}} \\\\ &= 5.27\\times10^{-20}\\text{ m/s} \\end{aligned}" },
    ],
    finalAnswer: "$\\Delta v \\ge 5.3\\times10^{-20}$ m/s, so the answer is 5.3 in the units asked for.",
  },
  explanation: {
    correctIdea: "The smallest spread in velocity is $\\hbar/(2m\\,\\Delta x)$.",
    whyCorrect:
      "The smallest spread in momentum depends only on $\\Delta x$. The mass enters when you turn momentum into velocity. At $5.3\\times10^{-20}$ m/s the grain would need about 60 years to move $10^{-10}$ m, the size of an atom.",
    whyWrong: [
      "10.5 uses $\\hbar$ in place of $\\hbar/2$.",
      "66.3 uses Planck's constant $h$ itself, which is $4\\pi$ times the number in the relation.",
    ],
  },
};
