import { createGrid } from "@/lib/quantum/wavefunction";
import { harmonicOscillatorPotential } from "@/lib/quantum/potentials";
import { gaussianTrialEnergy, minimizeGaussianTrialEnergy } from "@/lib/quantum/approximationMethods";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const grid = createGrid(1024, 0.05);
const V = harmonicOscillatorPotential(grid, 1, 1);
const badEnergy = gaussianTrialEnergy(grid, V, 3);
const { bestEnergy } = minimizeGaussianTrialEnergy(grid, V, { widthMin: 0.2, widthMax: 3, steps: 300 });

export const badWidthGivesWorseBound: MultipleChoiceProblem = {
  meta: {
    slug: "bad-width-gives-worse-bound",
    title: "A Trial Width of 3 Instead of 0.7",
    course: "approximation-methods",
    lesson: "quantum-mechanics/approximation-methods/the-variational-method",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["variational-method"],
    prerequisites: ["quantum-mechanics/approximation-methods/the-variational-method"],
  },
  question: {
    type: "multiple-choice",
    prompt: `For the harmonic oscillator $(\\hbar = m = \\omega = 1)$, a Gaussian trial with width $\\sigma=3$ (far from the optimum $\\sigma\\approx 0.7$) gives $\\langle H\\rangle\\approx ${badEnergy.toFixed(3)}$, compared to the optimized $\\langle H\\rangle\\approx ${bestEnergy.toFixed(3)}$. What does the variational theorem say about this?`,
    options: [
      { id: "a", text: "Both are valid upper bounds on $E_{0} = 0.5$; the badly-chosen width just gives a looser (higher) bound" },
      { id: "b", text: "The $\\sigma = 3$ result must be wrong, since it sits nowhere near the exact answer" },
      { id: "c", text: "Only the optimized result is a valid upper bound, since the theorem is a statement about the minimum over the family" },
      { id: "d", text: "This shows the variational method fails once the trial parameters are chosen badly enough" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Distance from the exact answer is not an error in a bound. The theorem says that $\\langle H\\rangle$ cannot fall below $E_{0}$; it does not say how close it has to come.",
      c: "The theorem applies to every normalized trial state, optimized or not. Optimization finds the tightest bound within a family; it is not a precondition for the inequality to hold.",
      d: "A large $\\langle H\\rangle$ does not break the theorem. A failure would be a value below $E_{0}$, and the theorem rules that out for any normalized state, however poorly chosen.",
    },
    defaultIncorrectFeedback: "Every normalized trial state gives a valid upper bound on $E_{0}$, regardless of how good or bad the parameter choice is. Only the tightness of the bound changes.",
  },
  hints: [
    { text: "State the theorem's hypothesis carefully: which trial states does $\\langle H\\rangle \\ge E_{0}$ apply to?" },
    { text: "Nothing in that hypothesis mentions optimization. Optimizing searches a family for the smallest $\\langle H\\rangle$; it is not a condition for the inequality." },
    { text: "Compare both numbers against $E_{0} = 0.5$ and ask whether either one violates the inequality." },
  ],
  solution: {
    steps: [{ description: "The variational theorem says $\\langle H\\rangle \\ge E_{0}$ for every normalized trial state. Neither number is below $E_{0} = 0.5$, so both are valid upper bounds. Optimizing over $\\sigma$ finds the tightest bound this family can give; it does not decide which bounds are legitimate." }],
    finalAnswer: "Both are valid upper bounds on $E_{0}$; the poorly chosen width gives a looser one.",
  },
  explanation: {
    correctIdea: "Validity and tightness are separate. The theorem promises validity for any normalized trial state, and tightness is what a good trial family and a good parameter choice buy you.",
    whyCorrect: "The theorem's hypothesis is only that the trial state is normalized, and both trials satisfy it. So both expectation values are at or above the true ground-state energy; the badly-chosen width buys nothing except a bound further from it.",
    whyWrong: [
      { optionId: "b", text: "Treats disagreement with the exact answer as an error. An upper bound is allowed to sit far above $E_{0}$." },
      { optionId: "c", text: "Adds a hypothesis the theorem does not have. It quantifies over every normalized trial state." },
      { optionId: "d", text: "Calls a loose bound a failure. A loose but valid bound is the whole of what the theorem promises for a single trial choice." },
    ],
  },
};
