import { QuantumCircuit, runCircuit } from "@/lib/quantum/circuitBuilder";
import { PAULI_Z } from "@/lib/quantum/gates";
import { exactGroundStateEnergy } from "@/lib/quantum/vqe";
import type { NumericProblem } from "@/lib/problems/types";

function expectationZ(theta: number): number {
  const circuit = new QuantumCircuit(1);
  circuit.ry(0, theta);
  const state = runCircuit(circuit);
  const probs = state.probabilities();
  return probs[0] - probs[1];
}

let bestVal = Infinity;
const steps = 2000;
for (let i = 0; i <= steps; i++) {
  const theta = (i / steps) * 2 * Math.PI;
  const val = expectationZ(theta);
  if (val < bestVal) bestVal = val;
}

const value = bestVal;
const exact = exactGroundStateEnergy(PAULI_Z);
if (Math.abs(value - exact) > 1e-6) {
  throw new Error(`circuit-vqe-matches-exact: expected grid search to match exact ground energy, got ${value} vs ${exact}`);
}

export const circuitVqeMatchesExact: NumericProblem = {
  meta: {
    slug: "circuit-vqe-matches-exact",
    title: "Grid-Search VQE Result for H=Z",
    course: "compilation-and-hybrid-algorithms",
    lesson: "quantum-software/compilation-and-hybrid-algorithms/variational-algorithm-implementation",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["variational-algorithms"],
    prerequisites: ["quantum-software/compilation-and-hybrid-algorithms/variational-algorithm-implementation"],
  },
  question: {
    type: "numeric",
    prompt: "A qubit starts in $|0\\rangle$ and is rotated about the $y$ axis by an angle $\\theta$. Grid-searching $\\theta$ over $[0, 2\\pi ]$, what minimum value of the expectation value $\\langle Z\\rangle$ does the search find?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.001,
    incorrectFeedback: "Think about the range of $\\langle Z\\rangle$: it runs between the two eigenvalues of $Z$, and the Ry ansatz sweeps that full range. If your value sits above the bottom of the range, either the search resolution or a sign convention slipped.",
    nearMisses: [
      { value: 1, feedback: "+1 is the maximum of $\\langle Z\\rangle$, reached at $\\theta = 0$. The search minimizes, so it runs the other way." },
      { value: 0, feedback: "0 is $\\langle Z\\rangle$ at $\\theta = \\pi/2$, on the equator. The Ry ansatz can go all the way to the south pole, where $\\langle Z\\rangle$ reaches its lowest eigenvalue." },
    ],
  },
  hints: [
    { text: "A variational search can at best match the true minimum. So first ask what the exact ground-state energy of $H = Z$ is, and which basis state achieves it." },
    { text: "The ground state of Z is $|1\\rangle$, the eigenstate with eigenvalue −1, and a rotation by $\\pi$ about the $y$ axis maps $|0\\rangle$ onto it exactly. The ansatz can therefore reach the true minimum." },
    { text: "So the grid search attains the exact ground-state energy of Z. Read that eigenvalue off the operator itself." },
  ],
  solution: {
    steps: [{ description: "The grid search finds $\\theta = \\pi$, giving $\\langle Z\\rangle = -1$ exactly, matching the lowest eigenvalue of $Z$, −1." }],
    finalAnswer: "-1",
  },
  explanation: {
    correctIdea: "A circuit-based variational search reproduces the matrix-based ground energy of Z exactly, not approximately, because the ansatz can reach the ground state.",
    whyCorrect: "$R_{y}(\\theta)$ sweeps the state around the Y axis, so $\\langle Z\\rangle$ traces $\\cos \\theta$ and bottoms out at −1 when $\\theta = \\pi$. A grid search over the rotation angle and the lowest eigenvalue of the matrix arrive at the same −1 by unrelated routes.",
    whyWrong: ["Any value other than exactly -1 would mean the grid missed $\\theta = \\pi$ or a sign convention slipped. The grid contains $\\theta = \\pi$, so neither happens."],
  },
};
