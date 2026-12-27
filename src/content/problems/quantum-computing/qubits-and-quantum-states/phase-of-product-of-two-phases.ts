import { Complex } from "@/lib/quantum/complex";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const z1 = Complex.fromPolar(1, Math.PI / 6);
const z2 = Complex.fromPolar(1, Math.PI / 3);
const product = z1.mul(z2);
const productPhase = product.phase(); // pi/2

export const phaseOfProductOfTwoPhases: MultipleChoiceProblem = {
  meta: {
    slug: "phase-of-product-of-two-phases",
    title: "Multiplying Two Complex Numbers by Phase",
    course: "qubits-and-quantum-states",
    lesson: "quantum-computing/qubits-and-quantum-states/complex-numbers-for-quantum-mechanics",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["complex-numbers", "polar-form", "phase"],
    prerequisites: ["quantum-computing/qubits-and-quantum-states/complex-numbers-for-quantum-mechanics"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "$z_1$ has phase $\\pi/6$ and $z_2$ has phase $\\pi/3$ (both modulus 1). What is the phase of $z_1 z_2$?",
    options: [
      { id: "a", text: "$\\pi/2$" },
      { id: "b", text: "$\\pi^2/18$" },
      { id: "c", text: "$\\pi/6$" },
      { id: "d", text: "$2\\pi/9$" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "That comes from multiplying the phases $(\\pi/6\\times \\pi/3 = \\pi^2/18)$ rather than adding them. Multiplying two complex numbers adds their phases.",
      c: "That is $z_1$'s own phase, unchanged. Multiplying by $z_2$ rotates it by $z_2$'s phase.",
      d: "Check the addition: $\\pi/6 +\\pi/3$ needs a common denominator (sixths), not ninths.",
    },
    defaultIncorrectFeedback: "Recall the polar-form multiplication rule: $z_1z_2 = r_1r_2\\, e^{i(\\theta_1+\\theta_2)}$, so the phases add.",
  },
  hints: [
    { text: "In polar form, $z_1z_2 = r_1r_2\\, e^{i(\\theta_1+\\theta_2)}$: magnitudes multiply, phases add." },
    { text: "Add $\\pi/6$ and $\\pi/3$ using a common denominator of 6." },
    { text: "$\\pi/6 + 2\\pi/6 = 3\\pi/6$." },
  ],
  solution: {
    steps: [
      { description: "Polar multiplication rule: phases add.", latex: "\\theta_1+\\theta_2 = \\frac{\\pi}{6}+\\frac{\\pi}{3}" },
      { description: "Common denominator.", latex: "\\frac{\\pi}{6}+\\frac{2\\pi}{6} = \\frac{3\\pi}{6} = \\frac{\\pi}{2}" },
    ],
    finalAnswer: "$\\pi/2$",
  },
  explanation: {
    correctIdea: "Multiplying complex numbers in polar form multiplies their magnitudes and adds their phases, a direct consequence of the exponent rule $e^{a}e^{b}=e^{a+b}$.",
    whyCorrect: `With $z_1 = e^{i\\pi/6}$ and $z_2 = e^{i\\pi/3}$, the product's phase is ${productPhase.toFixed(4)} ≈ π/2 (${(Math.PI / 2).toFixed(4)}).`,
    whyWrong: [
      { optionId: "b", text: "Multiplies the phases, applying the magnitude rule to the wrong quantity. Magnitudes multiply; phases add." },
      { optionId: "c", text: "Leaves $z_1$'s phase where it was, dropping $z_2$'s contribution entirely." },
      { optionId: "d", text: "Adds the two but slips on the arithmetic. $\\pi/6 +\\pi/3$ shares a denominator of 6, not 9." },
    ],
  },
};
