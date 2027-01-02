import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const verifyLxLyCommutatorSign: MultipleChoiceProblem = {
  meta: {
    slug: "verify-lx-ly-commutator-sign",
    title: "The Sign of [Ly,Lx]",
    course: "angular-momentum-and-spin",
    lesson: "quantum-mechanics/angular-momentum-and-spin/angular-momentum-commutation-relations",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["angular-momentum", "commutators"],
    prerequisites: ["quantum-mechanics/angular-momentum-and-spin/angular-momentum-commutation-relations"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Given $[L_x,L_y] = i\\hbar L_z$, what is $[L_y,L_x]$?",
    options: [
      { id: "a", text: "$-i\\hbar L_z$" },
      { id: "b", text: "$+i\\hbar L_z$" },
      { id: "c", text: "$i\\hbar L_x$" },
      { id: "d", text: "0" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Every commutator is antisymmetric: $[A,B] = -[B,A]$ always, so the sign flips.",
      c: "Swapping the operators in a commutator doesn't change which operator appears on the right-hand side, only the overall sign.",
      d: "$L_x$ and $L_y$ do not commute: $[L_x,L_y] = i\\hbar L_z$ is not zero, and swapping the operators only flips its sign.",
    },
    defaultIncorrectFeedback: "Recall the general commutator identity $[A,B] = -[B,A]$.",
  },
  hints: [
    { text: "Write out the definition: $[A,B] = AB - BA$." },
    { text: "Now write $[B,A] = BA - AB$ and compare the two expressions term by term." },
    { text: "Take a factor of $-1$ out of $BA - AB$. What is left inside the brackets?" },
  ],
  solution: {
    steps: [{ description: "$[L_y,L_x] = L_yL_x - L_xL_y$ $= -(L_xL_y - L_yL_x)$ $= -[L_x,L_y] = -i\\hbar L_z$. The antisymmetry is immediate from the definition, so nothing about $L_x$ and $L_y$ in particular is needed." }],
    finalAnswer: "$-i\\hbar L_z$, since swapping the two arguments of a commutator negates it.",
  },
  explanation: {
    correctIdea: "Commutator antisymmetry is an algebraic fact about the definition $AB - BA$, independent of what the two operators are.",
    whyCorrect: "Written out, $[L_y,L_x] = L_yL_x - L_xL_y$. That is minus $L_xL_y - L_yL_x$, and so it equals $-[L_x,L_y] = -i\\hbar L_z$.",
    whyWrong: [
      { optionId: "b", text: "Leaves the sign alone, treating the commutator as symmetric in its arguments. It is antisymmetric." },
      { optionId: "c", text: "Changes which operator appears on the right-hand side. Swapping the arguments changes the sign, not the result operator." },
      { optionId: "d", text: "Says the two commute, which contradicts the given $[L_x,L_y] = i\\hbar L_z$." },
    ],
  },
};
