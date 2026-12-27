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
      { value: 2, feedback: "2 would double-count: it adds $\\hbar$ for each spin. Each spin-1/2 contributes only $\\hbar/2$, so the sum is 1/2 + 1/2 = 1 in units of $\\hbar$." },
      { value: 0, feedback: "0 is the m value of the singlet and of the middle triplet state, where the two spins oppose. Here they align." },
    ],
  },
  hints: [
    { text: "$J_z$ is a sum of two operators, each acting on its own particle. Apply each piece to the state separately, then add the two contributions." },
    { text: "Each $S_z$ contributes plus a half (in units of $\\hbar$) when it acts on its own spin-up factor, and both spins here point up." },
    { text: "Add the two equal contributions. The result should match the m label the triplet notation assigns this state." },
  ],
  solution: {
    steps: [{ description: "Both particles contribute +1/2 each, summing to exactly 1." }],
    finalAnswer: "1.0",
  },
  explanation: {
    correctIdea: "This matches the triplet's $m = 1$ label directly: $|\\uparrow\\uparrow\\rangle$ is the $|1,1\\rangle$ state.",
    whyCorrect: "Applying the tensor-product construction $S_z\\otimes I + I\\otimes S_z$ to $|\\uparrow\\uparrow\\rangle$ gives the same value.",
    whyWrong: ["Answering 0.5 would forget that both particles contribute to the total $J_z$, not just one."],
  },
};
