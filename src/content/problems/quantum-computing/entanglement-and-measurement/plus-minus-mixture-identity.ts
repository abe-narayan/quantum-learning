import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";
import { pureStateDensityMatrix, convexCombination, maximallyMixedState } from "@/lib/quantum/densityMatrix";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const plus = new StateVector([new Complex(Math.SQRT1_2), new Complex(Math.SQRT1_2)]);
const minus = new StateVector([new Complex(Math.SQRT1_2), new Complex(-Math.SQRT1_2)]);
const mixture = convexCombination([
  { probability: 0.5, density: pureStateDensityMatrix(plus) },
  { probability: 0.5, density: pureStateDensityMatrix(minus) },
]);
if (!mixture.equals(maximallyMixedState(2), 1e-9)) {
  throw new Error("plusMinusMixtureIdentity: expected a 50/50 mix of |+> and |-> to equal I/2.");
}

export const plusMinusMixtureIdentity: MultipleChoiceProblem = {
  meta: {
    slug: "plus-minus-mixture-identity",
    title: "A 50/50 Mixture of |+⟩ and |−⟩",
    course: "entanglement-and-measurement",
    lesson: "quantum-computing/entanglement-and-measurement/pure-states-and-mixed-states",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["mixed-states", "maximally-mixed"],
    prerequisites: ["quantum-computing/entanglement-and-measurement/pure-states-and-mixed-states"],
  },
  question: {
    type: "multiple-choice",
    prompt: "What is $\\rho$ for a qubit prepared as $|+\\rangle$ with probability 0.5 and $|-\\rangle$ with probability 0.5?",
    options: [
      { id: "a", text: "$I/2$, the maximally mixed state" },
      { id: "b", text: "$|+\\rangle\\langle+|$, a pure state" },
      { id: "c", text: "$\\begin{pmatrix}0.5&-0.5\\\\-0.5&0.5\\end{pmatrix}$" },
      { id: "d", text: "The zero matrix" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "That would make the mixture pure. Mixing two different pure states, each with nonzero probability, gives a mixed result.",
      c: "That is $\\rho$ for $|-\\rangle$ alone, so the $|+\\rangle$ half of the mixture is missing. Add $0.5\\,|+\\rangle\\langle+|$ to $0.5\\,|-\\rangle\\langle-|$ entry by entry.",
      d: "$\\rho$ must have trace 1, never 0; the zero matrix is not a valid density matrix.",
    },
    defaultIncorrectFeedback: "Add the two density matrices $|+\\rangle\\langle +|$ and $|-\\rangle\\langle -|$, each weighted by 0.5, and simplify.",
  },
  hints: [
    { text: "Write out $|+\\rangle\\langle +|$ and $|-\\rangle\\langle -|$ explicitly as 2×2 matrices." },
    { text: "Their off-diagonal entries have opposite signs (+0.5 vs −0.5)." },
    { text: "Take half of each matrix, add them entry by entry, and compare the result with the four options." },
  ],
  solution: {
    steps: [
      {
        description: "Average the two density matrices.",
        latex: "\\begin{gathered} \\tfrac12\\begin{pmatrix}0.5&0.5\\\\0.5&0.5\\end{pmatrix} +\\tfrac12\\begin{pmatrix}0.5&-0.5\\\\-0.5&0.5\\end{pmatrix} \\\\ = \\begin{pmatrix}0.5&0\\\\0&0.5\\end{pmatrix} \\end{gathered}",
      },
    ],
    finalAnswer: "$\\rho = I/2$, the maximally mixed state.",
  },
  explanation: {
    correctIdea: "The off-diagonal terms of $|+\\rangle\\langle +|$ and $|-\\rangle\\langle -|$ are opposite in sign and cancel under averaging.",
    whyCorrect: "This matches the general result in the lesson Convex Combinations and Physical Mixtures: any orthonormal basis, mixed 50/50, gives I/2.",
    whyWrong: [
      { optionId: "b", text: "Keeps the result pure. Mixing two distinct pure states, each with nonzero probability, gives a mixed state." },
      { optionId: "c", text: "Is $|-\\rangle\\langle -|$ written out, dropping $|+\\rangle\\langle +|$'s positive off-diagonal contribution, so the coherences never cancel." },
      { optionId: "d", text: "Has trace 0. Every density matrix has trace 1." },
    ],
  },
};
