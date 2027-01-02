import { angularMomentumZ, totalAngularMomentumSquared } from "@/lib/quantum/angularMomentum";
import { commutator } from "@/lib/quantum/observables";
import type { NumericProblem } from "@/lib/problems/types";

const j = 1;
const comm = commutator(angularMomentumZ(j), totalAngularMomentumSquared(j));
let maxAbs = 0;
for (let r = 0; r < comm.rows; r++) {
  for (let c = 0; c < comm.cols; c++) {
    maxAbs = Math.max(maxAbs, comm.get(r, c).magnitude());
  }
}
const value = maxAbs;

export const lzL2CommutatorNumerically: NumericProblem = {
  meta: {
    slug: "lz-l2-commutator-numerically",
    title: "The [Lz, L²] Commutator Matrix for j=1",
    course: "the-hydrogen-atom",
    lesson: "quantum-mechanics/the-hydrogen-atom/central-potentials",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["commutator", "angular-momentum"],
    prerequisites: ["quantum-mechanics/the-hydrogen-atom/central-potentials"],
  },
  question: {
    type: "numeric",
    prompt: "Compute $[L_z, L^{2}]$ using the $j = 1$ matrix representations from Angular Momentum & Spin. What is the largest entry magnitude in the resulting commutator matrix?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.001,
    nearMisses: [
      { value: 1, tolerance: 0.01, feedback: "1 is the largest entry of $L_z$ itself in the $j = 1$ representation. The commutator is a different matrix, built from two products of $L_z$ with $L^{2}$." },
      { value: 2, tolerance: 0.01, feedback: "2 is $j(j+1)$ at $j = 1$, the eigenvalue $L^{2}$ carries on this multiplet. It is a property of $L^{2}$, not an entry of the commutator." },
      { value: 1.4142135623730951, tolerance: 0.01, feedback: "$\\sqrt{2}$ is the size of the off-diagonal entries of the raising and lowering operators $L_{+}$ and $L_{-}$ for $j = 1$. $L_x$ and $L_y$ have $1/\\sqrt{2}$ there. These are tools for building $L^{2}$, not entries of $[L_z, L^{2}]$: form $L_z L^{2} - L^{2} L_z$ in full and read its entries." },
    ],
    incorrectFeedback: "Form the commutator as $L_z L^{2}$ minus $L^{2} L_z$ with both matrices in the $j = 1$ representation, and work out what $L^{2}$ looks like as a matrix before multiplying. Rotational symmetry also says what to expect.",
  },
  hints: [
    { text: "You are asked for the largest entry of a commutator matrix. Before grinding through the multiplication, ask what the symmetry of $L^{2}$ predicts about its commutator with any single component." },
    { text: "$L^{2} = L_x^2+L_y^2+L_z^2$ treats the three axes on an equal footing. With $j = 1$, every basis state $|1, m\\rangle$ has the same $L^{2}$ eigenvalue, $j(j+1)\\hbar^{2}$. Write $L^{2}$ as a 3 by 3 matrix from that." },
    { text: "Now form $L_z L^{2}$ and $L^{2} L_z$ with that matrix, and subtract the second from the first entry by entry." },
  ],
  solution: {
    steps: [
      { description: "$L^{2} = L_x^2+L_y^2+L_z^2$ is rotationally invariant by construction (it's the same combination in any rotated frame)." },
      { description: "$L_z$ generates rotations about $z$; a rotationally invariant operator is unchanged by any rotation, so $[L_z,L^{2}] = 0$." },
      { description: "Directly, with the $j = 1$ matrices: $L^{2} = 2\\hbar^{2}I$, so $L_z L^{2}$ and $L^{2} L_z$ both equal $2\\hbar^{2}L_z$, and every entry of their difference is 0." },
    ],
    finalAnswer: "0",
  },
  explanation: {
    correctIdea: "For $j=1$, $L^2=2\\hbar^2 I$, a multiple of the identity, and the identity commutes with every matrix. So every $L_z$ eigenstate here is also an $L^2$ eigenstate.",
    whyCorrect: "Building the commutator from the explicit $j = 1$ matrices for $L_x$, $L_y$ and $L_z$ gives the zero matrix.",
    whyWrong: ["A nonzero answer means an arithmetic slip in building the ladder operators or in the commutator."],
  },
};
