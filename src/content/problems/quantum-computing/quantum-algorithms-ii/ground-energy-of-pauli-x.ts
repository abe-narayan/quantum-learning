import { PAULI_X } from "@/lib/quantum/gates";
import { exactGroundStateEnergy } from "@/lib/quantum/vqe";
import type { NumericProblem } from "@/lib/problems/types";

const value = exactGroundStateEnergy(PAULI_X);

export const groundEnergyOfPauliX: NumericProblem = {
  meta: {
    slug: "ground-energy-of-pauli-x",
    title: "Ground State Energy of H=X",
    course: "quantum-algorithms-ii",
    lesson: "quantum-computing/quantum-algorithms-ii/the-variational-principle-and-ansatz-circuits",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["vqe", "variational-principle"],
    prerequisites: ["quantum-computing/quantum-algorithms-ii/the-variational-principle-and-ansatz-circuits"],
  },
  question: {
    type: "numeric",
    prompt: "What is the ground state energy $E_0$ of the Hamiltonian $H = X$, where $X$ is the Pauli $X$ matrix?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "Since $X^2 = I$, X's eigenvalues are the two square roots of 1. Which of the two is the ground energy?",
    nearMisses: [
      { value: 1, feedback: "+1 is X's other eigenvalue, the highest energy. The ground state is the minimum, so take the other one." },
      { value: 0, feedback: "0 is $\\langle X\\rangle$ in the $|0\\rangle$ or $|1\\rangle$ state, not an eigenvalue of $X$. An energy level is an eigenvalue: look for the states that $X$ returns multiplied by a number." },
    ],
  },
  hints: [
    { text: "The ground energy is the smallest eigenvalue of $H$, so find the eigenvalues of $X$." },
    { text: "$X$ swaps $|0\\rangle$ and $|1\\rangle$. Look for combinations of the two that the swap returns unchanged apart from an overall factor." },
    { text: "Apply $X$ to $|+\\rangle$ and to $|-\\rangle$, the equal sum and difference of $|0\\rangle$ and $|1\\rangle$. Read off the factor each one picks up and take the smaller." },
  ],
  solution: {
    steps: [{ description: "$X|+\\rangle = |+\\rangle$ and $X|-\\rangle = -|-\\rangle$, so the eigenvalues of $X$ are +1 and −1. The ground energy is the smaller one, −1." }],
    finalAnswer: "$E_0 = -1$",
  },
  explanation: {
    correctIdea: "Every Pauli matrix has eigenvalues ±1, so its ground energy is always −1.",
    whyCorrect: "Since $X^2 = I$, every eigenvalue of $X$ squares to 1. Both $+1$ and $-1$ occur, on $|+\\rangle$ and $|-\\rangle$, and the ground energy is the lower of the two.",
    whyWrong: ["Answering +1 gives the highest energy rather than the lowest. The ground state corresponds to the minimum eigenvalue."],
  },
};
