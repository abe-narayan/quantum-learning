import { StateVector } from "@/lib/quantum/state";
import { PAULI_X, rotationAboutAxis, applySingleQubitGate } from "@/lib/quantum/gates";
import type { NumericProblem } from "@/lib/problems/types";

const initial = StateVector.zero(2);
const ideal = applySingleQubitGate(initial, PAULI_X, 0);
const epsilon = 0.1;
let actual = applySingleQubitGate(initial, PAULI_X, 0);
actual = applySingleQubitGate(actual, rotationAboutAxis({ x: 1, y: 0, z: 0 }, epsilon), 1);
/** Per-gate spectator fidelity, cos^2(eps/2), computed from the simulated state vectors. */
const perGate = ideal.innerProduct(actual).magnitudeSquared();
/** Largest gate count whose compounded fidelity is still at or above one half. */
const value = Math.floor(Math.log(0.5) / Math.log(perGate));

export const crosstalkFidelityAt01: NumericProblem = {
  meta: {
    slug: "crosstalk-fidelity-at-0.1",
    title: "How Long a Spectator Survives ε=0.1 Crosstalk",
    course: "noise-decoherence-and-scaling",
    lesson: "quantum-hardware/noise-decoherence-and-scaling/crosstalk",
    difficulty: "advanced",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["crosstalk", "scaling"],
    prerequisites: ["quantum-hardware/noise-decoherence-and-scaling/crosstalk"],
  },
  question: {
    type: "numeric",
    prompt:
      "Every gate on the active qubit leaks a spectator rotation of $\\epsilon = 0.1$ radians about the X axis onto its neighbor, which starts in $|0\\rangle$, so one leak costs that neighbor a fidelity factor of $\\cos^{2}(\\epsilon/2)$. Model each leak as an error that no later gate undoes, so these factors multiply. What is the largest number of gates that can run before the spectator's fidelity falls below 0.5?",
    inputHint: "a whole number of gates",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0,
    incorrectFeedback:
      "Two things have to be right. The per-gate factor takes the cosine of half the leaked angle, not of the angle itself, and the factors from successive gates multiply rather than add. Compound the first into the second, then solve for the gate count.",
    nearMisses: [
      {
        value: value + 1,
        feedback:
          "One gate too many. The exact solution of the compounding equation is not an integer, and at this count the running product has already dipped under one half, so the largest gate count still meeting the requirement is the one below.",
      },
      {
        value: Math.floor(Math.log(0.5) / Math.log(Math.cos(epsilon) ** 2)),
        feedback:
          "The half-angle has been dropped. Using $\\cos^{2}(\\epsilon)$ instead of $\\cos^{2}(\\epsilon/2)$ makes each gate look roughly four times as damaging, and shortens the answer by about the same factor.",
      },
      {
        value: Math.round(0.5 / (1 - perGate)),
        tolerance: 2,
        feedback:
          "This is an additive error budget: per-gate loss multiplied out until the losses sum to one half. Fidelity compounds multiplicatively, and the product decays more slowly than the sum accumulates, so the true depth is longer than this.",
      },
      {
        value: 15,
        feedback:
          "15 is right if every leak is the same rotation, so the angles add: $\\cos^{2}(N\\epsilon/2)$. This question asks for the other model, where each leak's factor multiplies.",
      },
      {
        value: 1,
        feedback:
          "A single gate costs only about 0.25% of the spectator's fidelity. The question is how far that small per-gate cost can be repeated before it adds up to half the state.",
      },
    ],
  },
  hints: [
    {
      text: "Every gate costs the same fraction, and no later gate gives any of it back. Ask what a chain of such fidelity factors does to the running total: do they add, or something else?",
    },
    {
      text: "Write the fidelity after N gates as the per-gate factor raised to the Nth power, and set that expression equal to one half. A logarithm turns the exponent into an ordinary multiplier and makes N solvable.",
    },
    {
      text: "Solve for N, then decide the rounding deliberately. The question asks for the largest count still at or above one half, which is not the same as the first count that falls below it.",
    },
  ],
  solution: {
    steps: [
      {
        description: "A spectator rotated by $\\epsilon$ keeps an overlap $\\cos(\\epsilon/2)$ with its intended state, and fidelity squares that overlap.",
        latex: "\\begin{aligned} F_{\\text{gate}} &= \\cos^2(\\epsilon/2) \\\\ &= \\cos^2(0.05) \\approx 0.997502 \\end{aligned}",
      },
      {
        description: "Errors that are never undone multiply their factors, so the requirement becomes an exponential inequality solved with logarithms.",
        latex: "\\begin{aligned} &F_{\\text{gate}}^{\\,N} \\ge \\tfrac12 \\\\ &\\Longleftrightarrow\\; N \\le \\frac{\\ln 0.5}{\\ln F_{\\text{gate}}} \\approx 277.1 \\end{aligned}",
      },
      {
        description:
          "N must be a whole number of gates and the inequality points downward, so the answer is 277. A single gate costs a quarter of one percent, which sounds negligible; two hundred and seventy-seven of them cost half the state.",
      },
    ],
    finalAnswer: "277 gates",
  },
  explanation: {
    correctIdea:
      "Crosstalk is a per-gate cost that looks trivial in isolation and sets a hard depth limit once compounded.",
    whyCorrect:
      "The half-angle gives $F \\approx 0.9975$ per gate, and the factors multiply, so the depth is $\\ln(0.5)/\\ln(F) \\approx 277.1$. Rounding down, because the requirement is a floor rather than a ceiling, gives 277: an idle neighbor is half-destroyed inside a circuit far shorter than any useful algorithm. The answer depends on the model. If every leak rotated the spectator the same way, the rotations would add coherently, the fidelity after $N$ gates would be $\\cos^{2}(N\\epsilon/2)$, and the answer would be 15. If each leak had a random sign, the average fidelity would be $(1 +\\cos^{N}\\epsilon)/2$, which never falls below one half.",
    whyWrong: [
      "Using $\\cos^{2}(\\epsilon)$ rather than $\\cos^{2}(\\epsilon/2)$ quadruples the apparent per-gate damage and cuts the depth to about a quarter of the truth.",
      "Adding per-gate losses instead of multiplying fidelities understates the surviving depth, because a product of factors just under one decays more slowly than the same losses accumulated linearly.",
    ],
  },
};
