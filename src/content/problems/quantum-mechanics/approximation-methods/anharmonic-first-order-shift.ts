import { harmonicOscillatorEnergyLevels, positionOperator } from "@/lib/quantum/harmonicOscillator";
import { firstOrderEnergyCorrection } from "@/lib/quantum/approximationMethods";
import type { NumericProblem } from "@/lib/problems/types";

const dim = 8;
const H0diag = harmonicOscillatorEnergyLevels(dim, 1);
const x = positionOperator(dim, 1, 1);
const x4 = x.mul(x).mul(x).mul(x);
const lambda = 0.02;
const Hprime = x4.scale(lambda);
const value = firstOrderEnergyCorrection(H0diag, Hprime, 0);

export const anharmonicFirstOrderShift: NumericProblem = {
  meta: {
    slug: "anharmonic-first-order-shift",
    title: "First-Order Ground-State Shift for λ=0.02",
    course: "approximation-methods",
    lesson: "quantum-mechanics/approximation-methods/time-independent-perturbation-theory",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["perturbation-theory"],
    prerequisites: ["quantum-mechanics/approximation-methods/time-independent-perturbation-theory"],
  },
  question: {
    type: "numeric",
    prompt: "For $H'=\\lambda x^4$ with $\\lambda = 0.02$ on the harmonic oscillator $(m = \\omega = \\hbar = 1)$, what is the first-order ground-state energy shift $E_0^{(1)}$?",
    inputHint: "as a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.0005,
    incorrectFeedback: "The Gaussian moment matters here: $\\langle 0|x^{4}|0\\rangle$ is 3/4, not the 1/2 that belongs to $x^{2}$. Multiply that moment by $\\lambda$.",
    nearMisses: [
      { value: lambda * 0.5, tolerance: 0.0002, feedback: "That uses $\\langle 0|x^{2}|0\\rangle = 1/2$. The perturbation is $x^{4}$, whose ground-state moment is $3\\langle x^{2}\\rangle^{2} = 3/4$." },
      { value: 0.75, tolerance: 0.002, feedback: "0.75 is the moment $\\langle 0|x^{4}|0\\rangle$ on its own. The energy shift multiplies it by the coupling $\\lambda$." },
      { value: 0.0075, tolerance: 0.0002, feedback: "0.0075 is the worked example's answer at $\\lambda = 0.01$. A first-order shift is linear in $\\lambda$, so doubling the coupling doubles the shift." },
    ],
  },
  hints: [
    { text: "$E_0^{(1)}=\\lambda\\langle 0|x^4|0\\rangle$. For a Gaussian ground state $\\langle x^{4}\\rangle = 3\\langle x^{2}\\rangle^{2}$, and $\\langle x^{2}\\rangle = 1/2$ here, so $\\langle x^{4}\\rangle = 3/4$." },
    { text: "$E_0^{(1)}=\\lambda\\times(3/4)$." },
    { text: "Multiply 0.02 by 0.75." },
  ],
  solution: {
    steps: [{ description: "$E_0^{(1)} = \\lambda\\langle 0|x^4|0\\rangle = 0.02\\times 0.75 = 0.015$." }],
    finalAnswer: "0.015",
  },
  explanation: {
    correctIdea: "This scales linearly with $\\lambda$ from the worked example's $\\lambda = 0.01$ case (0.0075), confirming the formula's linearity in the perturbation strength at first order.",
    whyCorrect: "To first order the shift is the average of the perturbation in the unperturbed state, $\\lambda\\langle 0|x^4|0\\rangle$. The Gaussian ground state has $\\langle x^4\\rangle = 3/4$, and $0.02\\times 3/4 = 0.015$.",
    whyWrong: ["Using $\\langle 0|x^{2}|0\\rangle = 1/2$ instead of $\\langle 0|x^{4}|0\\rangle = 3/4$ is a common mix-up between the two different moments of the Gaussian ground state."],
  },
};
