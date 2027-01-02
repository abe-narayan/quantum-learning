import { RYDBERG_EV } from "@/lib/quantum/hydrogenAtom";
import type { NumericProblem } from "@/lib/problems/types";

const ALPHA = 1 / 137;

function spinOrbitEnergyEV(n: number, l: number, j: number): number {
  const bracket = j * (j + 1) - l * (l + 1) - 0.75;
  return (RYDBERG_EV * ALPHA * ALPHA * bracket) / (2 * Math.pow(n, 3) * l * (l + 0.5) * (l + 1));
}

const splitting = spinOrbitEnergyEV(3, 1, 1.5) - spinOrbitEnergyEV(3, 1, 0.5);

export const threePSpinOrbitSplitting: NumericProblem = {
  meta: {
    slug: "3p-spin-orbit-splitting",
    title: "Spin-Orbit Splitting of the 3p Level",
    course: "symmetry-scattering-and-semiclassical-methods",
    lesson: "quantum-mastery/symmetry-scattering-and-semiclassical-methods/degenerate-perturbation-theory-and-fine-structure",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["fine-structure", "degenerate-perturbation-theory", "hydrogen"],
    prerequisites: ["quantum-mastery/symmetry-scattering-and-semiclassical-methods/degenerate-perturbation-theory-and-fine-structure"],
  },
  question: {
    type: "numeric",
    prompt:
      "Using $E_{\\text{SO}}(n,l,j)$ $= (13.6\\ \\text{eV})\\,\\alpha^2\\,\\dfrac{j(j+1)-l(l+1)-3/4}{2n^3\\,l(l+1/2)(l+1)}$, where the fine-structure constant is $\\alpha = 1/137$, compute the 3p spin-orbit splitting $\\Delta E = E_{\\text{SO}}(j{=}3/2) - E_{\\text{SO}}(j{=}1/2)$ for $n = 3$, $l = 1$, in eV.",
    inputHint: "in eV, to 3 significant figures; scientific notation is fine, e.g. 2.5e-4",
  },
  answer: {
    type: "numeric",
    value: splitting,
    tolerance: splitting * 0.02,
    toleranceType: "absolute",
    incorrectFeedback: "Compute $E_{\\text{SO}}$ at $j = 3/2$ and $j = 1/2$ separately for $n = 3$, $l = 1$ using the formula in the question, then subtract.",
  },
  hints: [
    { text: "Evaluate the bracket $j(j+1)-l(l+1)-3/4$ at $j = 3/2$ and at $j = 1/2$, with $l = 1$. The denominator is the same for both, since it does not contain $j$." },
    { text: "The brackets are +1 and −2. The shared denominator is $2n^3l(l+\\tfrac12)(l+1)$ $= 2\\cdot 27\\cdot 1\\cdot 1.5\\cdot 2$ $= 162$ at $n = 3$." },
    { text: "$\\Delta E(n=3) = (13.6\\text{ eV})\\,\\alpha^2\\,[1-(-2)]/162 = (13.6\\text{ eV})\\,\\alpha^2/54$." },
  ],
  solution: {
    steps: [
      { description: "Bracket at $j = 3/2$: 3/2·5/2 − 1·2 − 3/4 = 3.75 − 2 − 0.75 = 1. Bracket at $j = 1/2$: 1/2·3/2 − 2 − 3/4 = −2." },
      { description: "Denominator: $2\\cdot 3^3\\cdot 1\\cdot 1.5\\cdot 2 = 162$." },
      { description: "$\\Delta E = (13.6\\text{ eV})\\,\\alpha^2\\,(1-(-2))/162 = (13.6\\text{ eV})\\,\\alpha^2/54$, with $\\alpha = 1/137$: $(13.6\\text{ eV})\\,\\alpha^2 \\approx 7.246\\times10^{-4}$ eV, and dividing by 54 gives the splitting." },
    ],
    finalAnswer: `$\\approx ${splitting.toExponential(4).replace(/e(.+)/, "\\times 10^{$1}")}$ eV`,
  },
  explanation: {
    correctIdea: "The 3p splitting is smaller than the 2p splitting by exactly the $1/n^3$ scaling (both share $l = 1$, $j = 3/2$ and 1/2), a direct consequence of $\\langle 1/r^3\\rangle\\propto 1/n^3$.",
    whyCorrect: "The bracket evaluates to 1 at $j = 3/2$ and −2 at $j = 1/2$, so the splitting is proportional to their difference, 3. Dividing by $2n^3l(l+\\tfrac12)(l+1) = 162$ leaves $(13.6\\text{ eV})\\,\\alpha^2/54$, and it is the $\\alpha^2$ that puts the answer five orders of magnitude below the gross structure.",
    whyWrong: ["Reusing the $n = 2$ denominator (48, not 162) is a common slip. The $n^3$ factor has to be recomputed for $n = 3$."],
  },
};
