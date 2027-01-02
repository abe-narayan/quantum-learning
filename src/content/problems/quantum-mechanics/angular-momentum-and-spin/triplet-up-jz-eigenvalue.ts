import { Complex } from "@/lib/quantum/complex";
import { Matrix } from "@/lib/quantum/matrix";
import { angularMomentumZ } from "@/lib/quantum/angularMomentum";
import type { NumericProblem } from "@/lib/problems/types";

const Sz = angularMomentumZ(0.5);
const I2 = Matrix.identity(2);
const Jz = Sz.tensor(I2).add(I2.tensor(Sz));
const tripletUp = [Complex.ONE, Complex.ZERO, Complex.ZERO, Complex.ZERO];
const result = Jz.apply(tripletUp);
const value = result[0].re;

export const tripletUpJzEigenvalue: NumericProblem = {
  meta: {
    slug: "triplet-up-jz-eigenvalue",
    title: "Jz Eigenvalue of |↑↑⟩",
    course: "angular-momentum-and-spin",
    lesson: "quantum-mechanics/angular-momentum-and-spin/addition-of-angular-momentum",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["addition-of-angular-momentum"],
    prerequisites: ["quantum-mechanics/angular-momentum-and-spin/addition-of-angular-momentum"],
  },
  question: {
    type: "numeric",
    prompt: "Compute $J_z|\\uparrow\\uparrow\\rangle$ using $J_z = S_z\\otimes I + I\\otimes S_z$. What is the resulting eigenvalue (in units of $\\hbar$)?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "$S_z$ reads off plus a half from each spin-up factor, and $J_z$ sums the contributions of both particles.",
    nearMisses: [
      { value: 0.5, feedback: "0.5 counts one particle. $J_z = S_z\\otimes I + I\\otimes S_z$ sums both, and both spins are up." },
      { value: 2, feedback: "2 adds the Pauli matrix eigenvalue, 1, once for each spin. The spin operator is $S_z = (\\hbar/2)\\sigma_z$, so each spin-up factor contributes less than that." },
      { value: 0, feedback: "0 is the m value of the singlet and of the middle triplet state, where the two spins oppose. Here they align." },
    ],
  },
  hints: [
    { text: "$J_z$ is a sum of two operators, each acting on its own particle. Apply each piece to the state separately, then add the two contributions." },
    { text: "Each $S_z$ contributes plus a half (in units of $\\hbar$) when it acts on its own spin-up factor, and both spins here point up." },
    { text: "Add the two equal contributions. The result should match the m label the triplet notation assigns this state." },
  ],
  solution: {
    steps: [{ description: "Each term returns the state times $\\hbar/2$, since its $S_z$ acts on a spin-up factor. Adding the two gives $\\hbar$, so the eigenvalue is 1 in units of $\\hbar$.", latex: "J_z|\\uparrow\\uparrow\\rangle = \\tfrac{\\hbar}{2}|\\uparrow\\uparrow\\rangle + \\tfrac{\\hbar}{2}|\\uparrow\\uparrow\\rangle = \\hbar\\,|\\uparrow\\uparrow\\rangle" }],
    finalAnswer: "1.0",
  },
  explanation: {
    correctIdea: "Both spins point up along z, so each contributes $\\hbar/2$ and the z components add to $\\hbar$: $|\\uparrow\\uparrow\\rangle$ is the $m = 1$ state of the triplet.",
    whyCorrect: "In $J_z = S_z\\otimes I + I\\otimes S_z$ each term acts on one spin and leaves the other alone, so the two eigenvalues add.",
    whyWrong: ["Answering 0.5 would forget that both particles contribute to the total $J_z$, not just one."],
  },
};
