import { Complex } from "@/lib/quantum/complex";
import { Matrix } from "@/lib/quantum/matrix";
import { PAULI_X } from "@/lib/quantum/gates";
import { evolveDensityMatrix } from "@/lib/quantum/densityMatrix";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const rho = new Matrix([
  [new Complex(0.75), Complex.ZERO],
  [Complex.ZERO, new Complex(0.25)],
]);
const evolved = evolveDensityMatrix(rho, PAULI_X);
if (Math.abs(evolved.get(0, 0).re - 0.25) > 1e-9 || Math.abs(evolved.get(1, 1).re - 0.75) > 1e-9) {
  throw new Error("xGateOnBiasedMixture: expected X to swap the diagonal entries.");
}

export const xGateOnBiasedMixture: MultipleChoiceProblem = {
  meta: {
    slug: "x-gate-on-biased-mixture",
    title: "Applying X to a Biased Mixture",
    course: "entanglement-and-measurement",
    lesson: "quantum-computing/entanglement-and-measurement/evolution-and-measurement-of-density-matrices",
    difficulty: "beginner",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["unitary-evolution", "mixed-states"],
    prerequisites: ["quantum-computing/entanglement-and-measurement/evolution-and-measurement-of-density-matrices"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Apply $X$ to $\\rho=\\begin{pmatrix}0.75&0\\\\0&0.25\\end{pmatrix}$ using $\\rho'=X\\rho X^\\dagger$. What is $\\rho'$?",
    options: [
      { id: "a", text: "$\\begin{pmatrix}0.25&0\\\\0&0.75\\end{pmatrix}$" },
      { id: "b", text: "$\\begin{pmatrix}0.75&0\\\\0&0.25\\end{pmatrix}$ (unchanged)" },
      { id: "c", text: "$\\begin{pmatrix}0.5&0.25\\\\0.25&0.5\\end{pmatrix}$" },
      { id: "d", text: "$I/2$" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "$XX^\\dagger = I$, but that does not cancel the two factors here: $\\rho$ stands between them, and $X$ does not commute with this $\\rho$. Multiply $X\\rho$ first, then multiply the result by $X^\\dagger$.",
      c: "Conjugation by X permutes a density matrix's entries; it cannot create off-diagonal terms from a diagonal input.",
      d: "X is unitary, so it does not erase information the way a measurement or a noise channel would. It relabels which basis state carries which probability.",
    },
    defaultIncorrectFeedback: "X swaps the roles of $|0\\rangle$ and $|1\\rangle$. Apply that directly to $\\rho$'s diagonal entries.",
  },
  hints: [
    { text: "Write $X$ as a 2×2 matrix and note that $X^{\\dagger} = X$, so the product to compute is $X\\rho X$." },
    { text: "Do it in two steps. First form $X\\rho$: multiplying by $X$ on the left exchanges the two rows of $\\rho$." },
    { text: "Then multiply that result by $X$ on the right, which exchanges its two columns, and compare with the options." },
  ],
  solution: {
    steps: [
      { description: "X conjugation permutes the computational basis, swapping the roles of $|0\\rangle$ and $|1\\rangle$." },
      { description: "For diagonal $\\rho = \\operatorname{diag}(0.75,0.25)$, $X\\rho X^{\\dagger} = \\operatorname{diag}(0.25,0.75)$." },
    ],
    finalAnswer: "$\\rho' = \\operatorname{diag}(0.25, 0.75)$",
  },
  explanation: {
    correctIdea: "X conjugation swaps a diagonal density matrix's two entries, matching its action of flipping $|0\\rangle$↔$|1\\rangle$.",
    whyCorrect: "This is physically sensible: whatever probability was on $|0\\rangle$ moves to $|1\\rangle$ and vice versa, with no new coherence introduced.",
    whyWrong: [
      { optionId: "b", text: "Leaves $\\rho$ unchanged, which would make X the identity on a state that treats $|0\\rangle$ and $|1\\rangle$ differently." },
      { optionId: "c", text: "Invents off-diagonal terms. Conjugating a diagonal matrix by X permutes its entries and creates no coherence." },
      { optionId: "d", text: "Erases the bias, which is what a measurement or a noise channel would do. A unitary relabels the probabilities and keeps them." },
    ],
  },
};
