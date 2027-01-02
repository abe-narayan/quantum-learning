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
    incorrectFeedback: "$\\langle Z\\rangle = P(0) - P(1)$, so it always lies between the two eigenvalues of $Z$. Find both probabilities after the rotation, and look for the $\\theta$ that puts as much probability as possible on $|1\\rangle$.",
    nearMisses: [
      { value: 1, feedback: "+1 is the maximum of $\\langle Z\\rangle$, reached at $\\theta = 0$. The search minimizes, so it runs the other way." },
      { value: 0, feedback: "0 is $\\langle Z\\rangle$ at $\\theta = \\pi/2$, on the equator. The $y$ rotation can go all the way to the south pole of the Bloch sphere, where $\\langle Z\\rangle$ takes the value of the lowest eigenvalue of $Z$." },
    ],
  },
  hints: [
    { text: "$\\langle Z\\rangle$ can never go below the smallest eigenvalue of $Z$. So first ask which basis state belongs to that eigenvalue, and whether this rotation can reach it." },
    { text: "Write $\\langle Z\\rangle = P(0) - P(1)$ for $R_y(\\theta)|0\\rangle$, whose amplitudes are $\\cos(\\theta/2)$ and $\\sin(\\theta/2)$." },
    { text: "The grid includes $\\theta = \\pi$. Find the smallest value your expression takes over the whole range." },
  ],
  solution: {
    steps: [
      { description: "$R_y(\\theta)|0\\rangle = \\cos(\\theta/2)|0\\rangle + \\sin(\\theta/2)|1\\rangle$, so $\\langle Z\\rangle = \\cos^2(\\theta/2) - \\sin^2(\\theta/2) = \\cos\\theta$." },
      { description: "Over $[0, 2\\pi]$, $\\cos\\theta$ is smallest at $\\theta = \\pi$, where $\\langle Z\\rangle = -1$. This is the lowest eigenvalue of $Z$." },
    ],
    finalAnswer: "-1",
  },
  explanation: {
    correctIdea: "The rotation can carry $|0\\rangle$ all the way to $|1\\rangle$, the eigenstate of $Z$ with the lowest eigenvalue, so the minimum over $\\theta$ is the exact ground-state energy of $Z$.",
    whyCorrect: "$R_{y}(\\theta)$ turns the state about the $y$ axis, so $\\langle Z\\rangle = \\cos\\theta$ and it bottoms out at −1 when $\\theta = \\pi$.",
    whyWrong: ["Stopping at $\\theta = \\pi/2$, where $\\langle Z\\rangle = 0$, goes only halfway from $|0\\rangle$ to $|1\\rangle$. The minimum is at $\\theta = \\pi$."],
  },
};
