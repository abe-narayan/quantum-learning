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
    incorrectFeedback: "Two things to check. First the exact reference: the ladder formula gives $E_{n}$ as $n$ plus a half, times $\\hbar\\omega$, in these units. Second, whether your WKB search bracketed that value: a result far from the exact eigenvalue means the root was missed, not that WKB fails here.",
  },
  hints: [
    { text: "Two numbers are in play: the exact eigenvalue from the oscillator's energy ladder, and the WKB prediction from the quantization condition. Compute the exact one first as your reference." },
    { text: "The exact ladder is $E_{n} = (n + 1/2)\\hbar\\omega$, evaluated with $m = \\omega = 1$." },
    { text: "For the harmonic oscillator specifically, WKB happens to be exact. So expect the action-integral root to land on the exact eigenvalue, up to grid error." },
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
    correctIdea: "This reproduces the $n = 2$ row of the lesson's worked-example table, with the same near-exact agreement.",
    whyCorrect: "Bisecting on the action integral for $n = 2$ on this potential and grid gives 2.5003, within grid error of the exact 2.5.",
    whyWrong: ["A value far from 2.5 would suggest either a bracket [eMin,eMax] too narrow to contain the root, or a bug in the action-integral bisection."],
  },
};
