import { createGrid } from "@/lib/quantum/wavefunction";
import { harmonicOscillatorPotential } from "@/lib/quantum/potentials";
import { wkbQuantizedEnergy } from "@/lib/quantum/approximationMethods";
import type { NumericProblem } from "@/lib/problems/types";

const grid = createGrid(2048, 0.02);
const V = harmonicOscillatorPotential(grid, 1, 1);
const value = wkbQuantizedEnergy(grid, V, 2, { eMin: 0.01, eMax: 20 });

export const wkbEnergyForNEquals2: NumericProblem = {
  meta: {
    slug: "wkb-energy-for-n-equals-2",
    title: "The WKB-Quantized Energy for n=2",
    course: "approximation-methods",
    lesson: "quantum-mechanics/approximation-methods/the-wkb-approximation",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["wkb"],
    prerequisites: ["quantum-mechanics/approximation-methods/the-wkb-approximation"],
  },
  question: {
    type: "numeric",
    prompt: "Using the WKB quantization condition on the harmonic oscillator $(m = \\omega = 1)$, what energy does it predict for $n = 2$?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    nearMisses: [
      { value: 2, tolerance: 0.005, feedback: "2 is $\\hbar\\omega\\cdot n$ with the zero-point offset dropped. The WKB quantization condition carries the same half-integer offset the exact spectrum does, which is why the two agree so closely." },
      { value: 3, tolerance: 0.005, feedback: "3 is $\\hbar\\omega(n+1)$, a whole level too high. Check whether the offset added to $n$ was 1 rather than 1/2." },
      { value: 0.5, tolerance: 0.005, feedback: "0.5 is the ground-state energy. The prompt asks for $n = 2$." },
    ],
    incorrectFeedback: "Check two things: the turning points of $V = x^2/2$ at energy $E$ are $x = \\pm\\sqrt{2E}$, and the right side of the condition is $(n+\\tfrac12)\\pi\\hbar$ with $n = 2$.",
  },
  hints: [
    { text: "Write $\\int_{x_1}^{x_2} p\\,dx = (n+\\tfrac12)\\pi\\hbar$ with $p = \\sqrt{2E - x^2}$, and find the turning points." },
    { text: "The turning points are where $p = 0$, at $x = \\pm\\sqrt{2E}$. The curve $\\sqrt{2E - x^2}$ between them is half of a circle." },
    { text: "The integral is the area of a half disc of radius $\\sqrt{2E}$, which is $\\pi E$. Set it equal to $(n+\\tfrac12)\\pi\\hbar$ with $\\hbar = 1$." },
  ],
  solution: {
    steps: [
      { description: "Exact reference: $E_{2} = (2 + 1/2)(1) = 2.5$." },
      { description: "WKB's bisection search on the action integral converges to ≈2.5003 on this grid." },
      { description: "The comparison: WKB agrees with the exact 2.5 to about one part in ten thousand, limited only by grid resolution. This is the same near-exact agreement as the lesson's other rows." },
    ],
    finalAnswer: "≈2.5",
  },
  explanation: {
    correctIdea: "The oscillator's action integral is $\\pi E/\\omega$, so the WKB condition gives $E_n = (n+\\tfrac12)\\hbar\\omega$, the exact level, here 2.5.",
    whyCorrect: "Bisecting on the action integral for $n = 2$ on this potential and grid gives 2.5003, within grid error of the exact 2.5.",
    whyWrong: ["A value far from 2.5 would suggest either a bracket [eMin,eMax] too narrow to contain the root, or a bug in the action-integral bisection."],
  },
};
