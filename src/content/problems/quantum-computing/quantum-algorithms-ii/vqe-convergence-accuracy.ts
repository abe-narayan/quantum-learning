import { PAULI_X, PAULI_Z } from "@/lib/quantum/gates";
import { runVqe, exactGroundStateEnergy } from "@/lib/quantum/vqe";
import type { NumericProblem } from "@/lib/problems/types";

const H = PAULI_Z.scale(0.6).add(PAULI_X.scale(0.8));
const value = Math.abs(runVqe(H, 80).energy - exactGroundStateEnergy(H));

export const vqeConvergenceAccuracy: NumericProblem = {
  meta: {
    slug: "vqe-convergence-accuracy",
    title: "How Close Does VQE Get to the Exact Answer?",
    course: "quantum-algorithms-ii",
    lesson: "quantum-computing/quantum-algorithms-ii/vqe-a-worked-toy-example",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["vqe"],
    prerequisites: ["quantum-computing/quantum-algorithms-ii/vqe-a-worked-toy-example"],
  },
  question: {
    type: "numeric",
    prompt: "For $H = 0.6Z+0.8X$ with 80 optimizer iterations, approximately how far (in absolute value) is the energy found by the pattern-search VQE optimizer from the exact ground energy −1?",
    inputHint: "as a decimal in scientific notation, e.g. 3e-9; the order of magnitude is enough",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.95,
    toleranceType: "relative",
    nearMisses: [
      { value: 1e-9, tolerance: 0.95, feedback: "$10^{-9}$ would be respectable convergence for a noisy optimizer. This one does considerably better: the ansatz contains the exact ground state, and the landscape it searches is smooth, so it keeps going until its own stopping rules end the run." },
      { value: 1, tolerance: 0.5, feedback: "1 is the magnitude of the exact ground energy, not the distance from it. The question asks how far the optimizer's answer falls short, and it falls short by a vanishingly small amount." },
    ],
    incorrectFeedback:
      "This is an order-of-magnitude question, so a rounded decimal like 0.01 will not do. Think about what ends the search: a step size that has become tiny, and a very small minimum improvement a move must make to be kept. The lesson says how close that leaves the energy.",
  },
  hints: [
    { text: "The lesson states the convergence precision directly. Look for it before estimating." },
    { text: "The optimizer halves its step size repeatedly until the step is negligible, so ask what limits the final accuracy: the algorithm, or double-precision arithmetic itself." },
    { text: "Line the found energy up against the exact −1 digit by digit. How many digits agree before they part company, and what size gap does that leave?" },
  ],
  solution: {
    steps: [
      { description: "The search starts with a step of 0.5 radians and halves it whenever no move lowers the energy by more than $10^{-12}$. It stops once the step is below $10^{-6}$." },
      { description: "That happens after 28 iterations, at an energy of $-0.9999999999993878$, about $6\\times 10^{-13}$ above the exact $-1$." },
    ],
    finalAnswer: `$\\approx ${value.toExponential(2).replace(/e(.+)/, "\\times 10^{$1}")}$`,
  },
  explanation: {
    correctIdea: "With a fully expressive ansatz and this starting point, the optimizer gets within about $6\\times 10^{-13}$ on a smooth, single-minimum cost landscape, a floor set by its own stopping rules (a smallest step of about $10^{-6}$ and an acceptance threshold of $10^{-12}$) and not by double precision.",
    whyCorrect: "The ansatz can prepare the exact ground state and the cost landscape is smooth. The error that is left comes from the stopping rules: near a minimum the energy error grows as the square of the angle error, so stopping at steps of about $10^{-6}$ radians leaves roughly $10^{-12}$ or less.",
    whyWrong: ["Expecting only 2-3 decimal places of agreement understates how tightly this particular smooth, low-dimensional optimization converges given 80 iterations."],
  },
};
