import { Complex } from "@/lib/quantum/complex";
import { angularMomentumRaising } from "@/lib/quantum/angularMomentum";
import type { NumericProblem } from "@/lib/problems/types";

const jPlus = angularMomentumRaising(1.5);
const top = [Complex.ONE, Complex.ZERO, Complex.ZERO, Complex.ZERO]; // m=j=3/2
const result = jPlus.apply(top);
const value = Math.max(...result.map((a) => a.magnitude()));

export const jRaisingOperatorTopState: NumericProblem = {
  meta: {
    slug: "j-raising-operator-top-state",
    title: "J+ Acting on the Top Rung, j=3/2",
    course: "angular-momentum-and-spin",
    lesson: "quantum-mechanics/angular-momentum-and-spin/ladder-operators-and-the-angular-momentum-spectrum",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["angular-momentum", "ladder-operators"],
    prerequisites: ["quantum-mechanics/angular-momentum-and-spin/ladder-operators-and-the-angular-momentum-spectrum"],
  },
  question: {
    type: "numeric",
    prompt: "What is the magnitude of $J_+|j = 3/2,\\, m = 3/2\\rangle$ (the raising operator acting on the top rung)?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    nearMisses: [
      { value: 1.7320508075688772, tolerance: 0.01, feedback: "$\\sqrt{3}$ is what comes out with $m(m-1)$ under the root, which belongs to the lowering operator, or from the raising coefficient one rung down, at $m = 1/2$. Here the quantity under the root is $j(j+1) - m(m+1)$, at the top rung." },
      { value: 1.9364916731037085, tolerance: 0.01, feedback: "That is $\\sqrt{j(j+1)}$, the length of the total angular momentum vector. It is not what the raising operator produces from the top rung." },
      { value: 1.5, tolerance: 0.01, feedback: "1.5 is m itself. The question asks for the length of the vector J+ returns, not the quantum number labeling the state it acted on." },
    ],
    incorrectFeedback: "At the top rung $m$ already equals $j$. Put that value of $m$ into the raising coefficient $\\hbar\\sqrt{j(j+1) - m(m+1)}$.",
  },
  hints: [
    { text: "$J_+$ raises $m$ by one unit. Ask what state it would have to hand back here, and whether the spectrum of $J_z$ contains such a state at all." },
    { text: "The squared length of $J_+|j,m\\rangle$ is $\\hbar^{2}[j(j+1) - m(m+1)]$, which cannot be negative, so $m(m+1) \\le j(j+1)$ and $m$ is capped at $j$. A state with $m = j+1$ would break that cap, so the algebra cannot let $J_+$ produce one." },
    { text: "The raising coefficient is $\\hbar\\sqrt{j(j+1) - m(m+1)}$. Evaluate it at $m = j = 3/2$ and report the magnitude that leaves." },
  ],
  solution: {
    steps: [
      { description: "At the top rung $m = j = 3/2$, so the two terms under the root of the raising coefficient are equal.", latex: "\\hbar\\sqrt{\\tfrac32\\cdot\\tfrac52 - \\tfrac32\\cdot\\tfrac52} = 0" },
      { description: "So $J_+|3/2, 3/2\\rangle$ is the zero vector, and its magnitude is 0." },
    ],
    finalAnswer: "0",
  },
  explanation: {
    correctIdea: "At the top rung, $m = j = 3/2$, the coefficient $\\hbar\\sqrt{j(j+1)-m(m+1)}$ is zero, so $J_+$ gives the zero vector: there is no state with $m = 5/2$.",
    whyCorrect: "Building J+ as a matrix from the standard matrix-element formula and applying it to the top rung gives the zero vector, matching the derivation.",
    whyWrong: ["A nonzero answer would mean the raising operator could push m past its theoretical bound, contradicting the derivation."],
  },
};
