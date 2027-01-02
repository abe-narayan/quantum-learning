import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";
import { HADAMARD, applySingleQubitGate } from "@/lib/quantum/gates";
import type { NumericProblem } from "@/lib/problems/types";

const delta = (2 * Math.PI) / 3;
const psi = new StateVector([new Complex(Math.SQRT1_2), Complex.fromPolar(Math.SQRT1_2, delta)]);
const pPlus = applySingleQubitGate(psi, HADAMARD, 0).probabilities()[0];

export const pPlusAtTwoThirdsPiPhase: NumericProblem = {
  meta: {
    slug: "p-plus-at-two-thirds-pi-phase",
    title: "P(+) at a Relative Phase of 2π/3",
    course: "qubits-and-quantum-states",
    lesson: "quantum-computing/qubits-and-quantum-states/global-and-relative-phase",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["relative-phase", "interference", "x-basis"],
    prerequisites: [
      "quantum-computing/qubits-and-quantum-states/global-and-relative-phase",
      "quantum-computing/qubits-and-quantum-states/measurement-and-probability",
    ],
  },
  question: {
    type: "numeric",
    prompt:
      "$|\\psi\\rangle = \\frac{1}{\\sqrt2}|0\\rangle + e^{i\\delta}\\frac{1}{\\sqrt2}|1\\rangle$ with $\\delta=\\frac{2\\pi}{3}$. What is $P(+)$, the probability of measuring $|+\\rangle$ in the X basis?",
    inputHint: "as a decimal between 0 and 1",
  },
  answer: {
    type: "numeric",
    value: pPlus,
    tolerance: 0.01,
    incorrectFeedback: "Use $P(+)=\\frac{1+2\\operatorname{Re}(\\alpha^*\\beta)}{2}$ from the Measurement lesson, with $\\alpha=\\frac{1}{\\sqrt2}$ and $\\beta=e^{i\\delta}\\frac{1}{\\sqrt2}$.",
    nearMisses: [
      { value: 0.5, feedback: "0.5 is $P(0)$, the computational-basis probability. It doesn't depend on $\\delta$ at all, which is why you need the X basis to see a relative phase." },
      { value: 0.75, feedback: "0.75 comes from a wrong sign on the interference term: either $\\cos(2\\pi/3)$ was taken as positive, or the $P(-)$ formula, which subtracts that term, was used. 120° is in the second quadrant, where cosine is negative, and $P(+)$ adds the term." },
      { value: -0.5, feedback: "−0.5 is $\\cos \\delta$ itself. It still has to be folded into $P(+) = (1 + 2\\,\\mathrm{Re}(\\alpha^*\\beta))/2$, where $\\mathrm{Re}(\\alpha^*\\beta) = \\cos(\\delta)/2$." },
    ],
  },
  hints: [
    { text: "Write the state as $\\alpha|0\\rangle+\\beta|1\\rangle$ and use $P(+)=\\frac{1+2\\operatorname{Re}(\\alpha^*\\beta)}{2}$. Start by working out $\\alpha^*\\beta$, which is where the relative phase $\\delta$ enters." },
    { text: "$\\alpha^*\\beta = (1/\\sqrt{2})\\cdot e^{i\\delta}\\cdot(1/\\sqrt{2}) = e^{i\\delta}/2$, so $\\mathrm{Re}(\\alpha^*\\beta) = \\cos(\\delta)/2$." },
    { text: "$2\\pi/3$ is 120°, in the second quadrant, so $\\cos(\\delta)$ is negative. Evaluate it, then substitute into the $P(+)$ formula." },
  ],
  solution: {
    steps: [
      { description: "$\\alpha^*\\beta = \\frac{1}{\\sqrt2}\\cdot e^{i\\delta}\\cdot\\frac{1}{\\sqrt2} = \\frac{e^{i\\delta}}{2}$, so $\\operatorname{Re}(\\alpha^*\\beta) = \\frac{\\cos\\delta}{2}$." },
      { description: "At $\\delta=2\\pi/3$: $\\cos(2\\pi/3)=-\\frac12$, so $\\operatorname{Re}(\\alpha^*\\beta) = -\\frac14$." },
      { description: "$P(+) = \\frac{1+2(-1/4)}{2} = \\frac{1-1/2}{2} = \\frac14$.", latex: `\\begin{aligned} P(+) &= \\frac{1+2\\cos(2\\pi/3)/2}{2} \\\\ &\\approx ${pPlus.toFixed(4)} \\end{aligned}` },
    ],
    finalAnswer: `$P(+) \\approx ${pPlus.toFixed(3)}$`,
  },
  explanation: {
    correctIdea: "$P(+)$ is a continuous function of the relative phase $\\delta$, sweeping from 1 (constructive, $\\delta = 0$) down to 0 (destructive, $\\delta = \\pi$) and back.",
    whyCorrect: "At $\\delta = 2\\pi/3$, $\\cos(\\delta)$ is negative but not at its most negative, so $P(+)$ falls below 1/2 but stays above 0. The interference is only partial.",
    whyWrong: [
      "Using $P(0) = |\\alpha|^2 = 0.5$ gives the computational-basis probability, which by construction does not depend on $\\delta$.",
      "Reporting $\\cos(\\delta)$ itself as the answer. It still has to go into $(1 +\\cos \\delta)/2$, and a probability can never be negative.",
    ],
  },
};
