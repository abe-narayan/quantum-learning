import { angularMomentumX, angularMomentumY, angularMomentumZ } from "@/lib/quantum/angularMomentum";
import { commutator } from "@/lib/quantum/observables";
import { Complex } from "@/lib/quantum/complex";
import type { NumericProblem } from "@/lib/problems/types";

const j = 2;
const comm = commutator(angularMomentumX(j), angularMomentumY(j));
const Jz = angularMomentumZ(j);
const diff = comm.get(0, 0).sub(Jz.get(0, 0).mul(Complex.I)).magnitude();
const value = diff;

export const jxJyCommutatorJ2: NumericProblem = {
  meta: {
    slug: "jx-jy-commutator-j2",
    title: "The (0,0) Entry of [Jx,Jy] − iJz at j=2",
    course: "angular-momentum-and-spin",
    lesson: "quantum-mechanics/angular-momentum-and-spin/angular-momentum-commutation-relations",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["angular-momentum", "commutators"],
    prerequisites: ["quantum-mechanics/angular-momentum-and-spin/angular-momentum-commutation-relations"],
  },
  question: {
    type: "numeric",
    prompt: "Build $J_x$, $J_y$ and $J_z$ for $j = 2$ $(\\hbar = 1)$ from the standard ladder-operator matrix elements. What is the (0,0) entry of $[J_x,J_y] - iJ_z$? State the value the commutation relation requires.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.001,
    nearMisses: [
      { value: 1, tolerance: 0.01, feedback: "1 would be a surviving discrepancy of order the matrix entries themselves. The commutation relation is an exact operator identity, so the difference has to vanish rather than merely be small." },
      { value: 6, tolerance: 0.01, feedback: "A 6 appears when the factor 1/2 is missing from both $J_x = (J_+ + J_-)/2$ and $J_y = (J_+ - J_-)/(2i)$. Put both halves back and take the difference again." },
      { value: 2, tolerance: 0.01, feedback: "2 is the size of the (0,0) entry of $J_z$, and of $[J_x,J_y]$ on its own, at $j = 2$. The question asks for $[J_x,J_y]$ minus $iJ_z$. If you did subtract, check that both $J_x$ and $J_y$ carry their factor of 1/2." },
    ],
    incorrectFeedback: "The check asks for the difference between two things the algebra says are equal. If you computed something nonzero, compare orderings: the commutator is $J_xJ_y$ minus $J_yJ_x$, in that order, and the right side carries the factor of i.",
  },
  hints: [
    { text: "The commutation relation $[J_x,J_y] = i\\hbar J_z$ ($\\hbar = 1$ here) was derived to hold for any $j$, not just orbital angular momentum." },
    { text: "The prompt asks for a difference between the two sides of that relation. What does an exact identity say about how its two sides compare, entry by entry?" },
    { text: "Build $[J_x,J_y] - iJ_z$ at $j = 2$ and read off its (0,0) entry, remembering the commutator is $J_xJ_y$ minus $J_yJ_x$ in that order and the right side carries the $i$." },
  ],
  solution: {
    steps: [
      { description: "With the basis ordered $m = 2, 1, 0, -1, -2$, the only nonzero entries in the first row and column of $J_x$ and $J_y$ link $m = 2$ with $m = 1$: $(J_x)_{01} = (J_x)_{10} = 1$, $(J_y)_{01} = -i$ and $(J_y)_{10} = i$." },
      { description: "So $[J_x,J_y]_{00} = i - (-i) = 2i$. Since $(J_z)_{00} = 2$, $(iJ_z)_{00} = 2i$ too, and the difference is 0." },
      { description: "This is no accident: $[J_x,J_y] = iJ_z$ holds for any $j$, so every entry of the difference is 0." },
    ],
    finalAnswer: "0",
  },
  explanation: {
    correctIdea: "The relation $[J_x,J_y] = iJ_z$ is part of the angular momentum algebra for every $j$, so at $j = 2$ the difference is zero in every entry.",
    whyCorrect: "Matrices built from the ladder-operator matrix elements satisfy the algebra exactly, to floating-point precision.",
    whyWrong: ["Any nonzero answer would indicate either an error in the matrices or a misunderstanding of what an exact commutation relation guarantees."],
  },
};
