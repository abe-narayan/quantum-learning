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
    title: "Comparing the 2p and 3p Spin-Orbit Splittings",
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
      "Hydrogen's 2p and 3p levels both have $l=1$, and spin-orbit coupling splits each into $j=3/2$ and $j=1/2$. With $E_{\\text{SO}}(n,l,j)$ $= (13.6\\ \\text{eV})\\,\\alpha^2\\,\\dfrac{j(j+1)-l(l+1)-3/4}{2n^3\\,l(l+1/2)(l+1)}$, where $\\alpha$ is the fine-structure constant, find the exact ratio $\\Delta E(2p)/\\Delta E(3p)$ of the two splittings without computing either one.",
    inputHint: "a decimal",
  },
  answer: {
    type: "numeric",
    value: ratio,
    tolerance: 0.01,
    incorrectFeedback: "Write the splitting for $n=2$ and for $n=3$ and cancel everything the two share.",
    nearMisses: [
      { value: 1.5, feedback: "1.5 is the ratio of the principal quantum numbers themselves. The splitting does not fall off as $1/n$: check which power of $n$ is in the formula's denominator." },
      { value: 2.25, tolerance: 0.005, feedback: "2.25 is $(3/2)^2$, which would follow from a splitting that fell off as $1/n^2$. Check which power of $n$ is in the formula's denominator." },
      { value: 8 / 27, tolerance: 0.005, feedback: "That is the reciprocal. The smaller $n$ has the larger splitting, so the ratio $\\Delta E(2)/\\Delta E(3)$ exceeds 1." },
    ],
  },
  hints: [
    { text: "Write the formula once for $n=2$ and once for $n=3$. Which factors change?" },
    { text: "Write the ratio with everything the two share canceled, so that only each level's own n-dependence is left on either side." },
    { text: "You are now dividing one reciprocal cube by another. Do that inversion carefully: dividing by $1/n^3$ multiplies by $n^3$, so the larger $n$ ends up in the numerator." },
  ],
  solution: {
    steps: [{ description: "$\\Delta E(n = 2)/\\Delta E(n = 3) = n_3^3/n_2^3 = 3^3/2^3 = 27/8 = 3.375$, since every other factor cancels in the ratio." }],
    finalAnswer: "3.375",
  },
  explanation: {
    correctIdea: "Spin-orbit splitting scales as $1/n^3$ at fixed $l$ and $j$, because $\\langle 1/r^3\\rangle\\propto 1/n^3$.",
    whyCorrect: "$3.375 = (3/2)^3$, which matches the splittings $4.5287\\times10^{-5}$ eV and $1.3419\\times10^{-5}$ eV.",
  },
};
