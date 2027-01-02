import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";
import { PAULI_X } from "@/lib/quantum/gates";
import { pureStateDensityMatrix, densityMatrixExpectationValue } from "@/lib/quantum/densityMatrix";
import type { NumericProblem } from "@/lib/problems/types";

const minusState = new StateVector([new Complex(Math.SQRT1_2), new Complex(-Math.SQRT1_2)]);
const rho = pureStateDensityMatrix(minusState);
const expectation = densityMatrixExpectationValue(rho, PAULI_X).re;

export const minusStateXExpectationViaRho: NumericProblem = {
  meta: {
    slug: "minus-state-x-expectation-via-rho",
    title: "⟨X⟩ for |−⟩, Computed via Tr(ρX)",
    course: "entanglement-and-measurement",
    lesson: "quantum-computing/entanglement-and-measurement/from-state-vectors-to-density-matrices",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["density-matrix", "expectation-value", "trace"],
    prerequisites: ["quantum-computing/entanglement-and-measurement/from-state-vectors-to-density-matrices"],
  },
  question: {
    type: "numeric",
    prompt:
      "For $|-\\rangle=\\frac{1}{\\sqrt2}(|0\\rangle-|1\\rangle)$, compute $\\langle X\\rangle$ using $\\text{Tr}(\\rho X)$, where $\\rho=|-\\rangle\\langle-|$.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: expectation,
    tolerance: 0.01,
    incorrectFeedback: "Recall that $|-\\rangle$ is an eigenstate of X. With which eigenvalue?",
    nearMisses: [
      { value: 1, feedback: "+1 is $\\langle X\\rangle$ for $|+\\rangle$. $|-\\rangle$ has a minus sign between its two amplitudes, and $X$ swaps them: apply $X$ to $|-\\rangle$ and compare the result, sign included, with $|-\\rangle$." },
      { value: 0, feedback: "$\\langle X\\rangle = 0$ belongs to a state with no $X$-coherence, such as $|0\\rangle$ or $|1\\rangle$. $|-\\rangle$ is an $X$ eigenstate, so its $\\langle X\\rangle$ sits at an extreme of the range." },
    ],
  },
  hints: [
    { text: "Apply $X$ to $|-\\rangle$. It swaps $|0\\rangle$ and $|1\\rangle$: how does the result compare with the state you started with?" },
    { text: "For an eigenstate, $\\langle A\\rangle$ equals the eigenvalue directly." },
    { text: "So find the number $c$ with $X|-\\rangle = c\\,|-\\rangle$. To check it with the trace, write $\\rho$ as a 2×2 matrix, multiply by $X$, and add the diagonal entries." },
  ],
  solution: {
    steps: [
      { description: "$|-\\rangle$ is an eigenstate of $X$ with eigenvalue −1: $X|-\\rangle=-|-\\rangle$." },
      { description: "So $\\langle X\\rangle=\\langle-|X|-\\rangle=\\langle-|(-|-\\rangle)=-\\langle-|-\\rangle=-1$." },
      { description: "The trace gives the same value. Here $\\rho = \\tfrac12\\begin{pmatrix}1&-1\\\\-1&1\\end{pmatrix}$, so $\\rho X = \\tfrac12\\begin{pmatrix}-1&1\\\\1&-1\\end{pmatrix}$ and $\\text{Tr}(\\rho X) = -1$." },
    ],
    finalAnswer: "$\\langle X\\rangle = -1$",
  },
  explanation: {
    correctIdea: "$|-\\rangle$ is an $X$-eigenstate with eigenvalue −1, so $\\langle X\\rangle = -1$ regardless of which formula computes it.",
    whyCorrect: "Every measurement of $X$ on $|-\\rangle$ returns $-1$, so the average is $-1$. $\\operatorname{Tr}(\\rho X)$ and $\\langle -|X|-\\rangle$ are two ways of writing that average.",
    whyWrong: ["Confusing $|-\\rangle$ with $|+\\rangle$ (eigenvalue +1) gives the wrong sign."],
  },
};
