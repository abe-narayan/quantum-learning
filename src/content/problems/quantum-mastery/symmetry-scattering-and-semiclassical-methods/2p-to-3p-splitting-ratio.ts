import { RYDBERG_EV } from "@/lib/quantum/hydrogenAtom";
import type { NumericProblem } from "@/lib/problems/types";

const ALPHA = 1 / 137;

function spinOrbitEnergyEV(n: number, l: number, j: number): number {
  const bracket = j * (j + 1) - l * (l + 1) - 0.75;
  return (RYDBERG_EV * ALPHA * ALPHA * bracket) / (2 * Math.pow(n, 3) * l * (l + 0.5) * (l + 1));
}

const splitting2p = spinOrbitEnergyEV(2, 1, 1.5) - spinOrbitEnergyEV(2, 1, 0.5);
const splitting3p = spinOrbitEnergyEV(3, 1, 1.5) - spinOrbitEnergyEV(3, 1, 0.5);
const ratio = splitting2p / splitting3p;

export const twoPToThreePSplittingRatio: NumericProblem = {
  meta: {
    slug: "2p-to-3p-splitting-ratio",
    title: "The n³ Scaling of Spin-Orbit Splitting",
    course: "symmetry-scattering-and-semiclassical-methods",
    lesson: "quantum-mastery/symmetry-scattering-and-semiclassical-methods/degenerate-perturbation-theory-and-fine-structure",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["fine-structure", "hydrogen", "scaling"],
    prerequisites: ["quantum-mastery/symmetry-scattering-and-semiclassical-methods/degenerate-perturbation-theory-and-fine-structure"],
  },
  question: {
    type: "numeric",
    prompt:
      "The 2p spin-orbit splitting is $\\Delta E(n = 2) \\approx 4.5287\\times 10^{-5}$ eV; the 3p splitting is $\\Delta E(n = 3) \\approx 1.3419\\times 10^{-5}$ eV. Since $l$ and $j$ are identical in both, only the $1/n^3$ prefactor differs. Compute the exact ratio $\\Delta E(n = 2)/\\Delta E(n = 3)$.",
    inputHint: "a decimal",
  },
  answer: {
    type: "numeric",
    value: ratio,
    tolerance: 0.01,
    incorrectFeedback: "Every other factor in the boxed formula is identical between the two cases. Only $1/n^3$ changes, so the ratio is $(3/2)^3$.",
    nearMisses: [
      { value: 1.5, feedback: "1.5 is the ratio of the principal quantum numbers. The splitting scales as $1/n^3$, so the ratio is that cubed." },
      { value: 2.25, tolerance: 0.005, feedback: "2.25 is $(3/2)^2$, one power short. The $\\langle 1/r^3\\rangle$ expectation gives a cubic dependence on $n$." },
      { value: 8 / 27, tolerance: 0.005, feedback: "That is the reciprocal. The smaller $n$ has the larger splitting, so the ratio $\\Delta E(2)/\\Delta E(3)$ exceeds 1." },
    ],
  },
  hints: [
    { text: "The prompt says every factor but one is shared between the two levels. In a ratio, a shared factor does not survive." },
    { text: "Write the ratio with that shared bracket canceled, so that only each level's own n-dependence is left on either side." },
    { text: "You are now dividing one reciprocal cube by another. Do that inversion carefully: dividing by $1/n^3$ multiplies by $n^3$, so the larger $n$ ends up in the numerator." },
  ],
  solution: {
    steps: [{ description: "$\\Delta E(n = 2)/\\Delta E(n = 3) = n_3^3/n_2^3 = 3^3/2^3 = 27/8 = 3.375$, since every other factor cancels in the ratio." }],
    finalAnswer: "3.375",
  },
  explanation: {
    correctIdea: "Spin-orbit splitting scales as $1/n^3$ at fixed $l$ and $j$, because $\\langle 1/r^3\\rangle\\propto 1/n^3$.",
    whyCorrect: "$3.375 = (3/2)^3$ exactly, matching the two numeric splittings given in the prompt to four significant figures.",
  },
};
