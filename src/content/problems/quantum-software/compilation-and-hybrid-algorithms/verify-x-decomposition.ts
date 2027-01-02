import { PAULI_X, rotationY, rotationZ } from "@/lib/quantum/gates";
import { matricesEqualUpToGlobalPhase } from "@/lib/quantum/gateDecomposition";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const composed = rotationZ(Math.PI).mul(rotationY(Math.PI));
if (!matricesEqualUpToGlobalPhase(composed, PAULI_X)) {
  throw new Error("verify-x-decomposition: expected Rz(pi)Ry(pi) to equal X up to global phase.");
}

export const verifyXDecomposition: MultipleChoiceProblem = {
  meta: {
    slug: "verify-x-decomposition",
    title: "Does Rz(π)Ry(π) Equal X?",
    course: "compilation-and-hybrid-algorithms",
    lesson: "quantum-software/compilation-and-hybrid-algorithms/gate-decomposition",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["gate-decomposition"],
    prerequisites: ["quantum-software/compilation-and-hybrid-algorithms/gate-decomposition"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Does the composed matrix $R_{z}(\\pi)\\cdot R_{y}(\\pi)$ equal the X gate, up to global phase?",
    options: [
      { id: "a", text: "Yes: the product is X up to an overall phase, so the two act identically on every input state" },
      { id: "b", text: "No: $R_{y}(\\pi)$ already flips the basis states, so composing with $R_{z}(\\pi)$ overshoots and lands on Z" },
      { id: "c", text: "Yes at the poles of the Bloch sphere, but not as a general matrix identity for every state" },
      { id: "d", text: "No, the order is backwards: only $R_{y}(\\pi)\\cdot R_{z}(\\pi)$ gives X, and matrix products do not commute" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "$R_{y}(\\pi)$ alone maps $|0\\rangle$ to $|1\\rangle$ and $|1\\rangle$ to $-|0\\rangle$, so by itself it differs from X by a sign in one column. That does not make the product Z: multiplying on the left by the diagonal matrix $R_{z}(\\pi)$ only rescales the rows, so the zeros stay where they are and the product cannot be the diagonal matrix Z.",
      c: "Two matrices either agree up to a phase or they do not; there is no basis in which the question is settled state by state. Multiply them out and compare all four entries.",
      d: "Matrix products do not commute in general, but that does not settle this case: two orders can still differ by nothing more than an overall factor. Multiply in the order the question writes, $R_{z}(\\pi)$ on the left, and compare all four entries with X.",
    },
    defaultIncorrectFeedback: "Write $R_{z}(\\pi) = \\operatorname{diag}(-i, i)$ and $R_y(\\pi) = \\begin{pmatrix}0&-1\\\\1&0\\end{pmatrix}$, multiply, and compare the result to X entry by entry, allowing an overall phase.",
  },
  hints: [
    { text: "$R_z(\\pi) = \\mathrm{diag}(e^{-i\\pi/2}, e^{i\\pi/2}) = \\mathrm{diag}(-i, i)$, and $R_y(\\pi) = \\begin{pmatrix}0&-1\\\\1&0\\end{pmatrix}$." },
    { text: "Multiply the two 2×2 matrices out before comparing anything." },
    { text: "Compare the product with X = [[0, 1], [1, 0]] and ask whether a single overall factor accounts for any difference." },
  ],
  solution: {
    steps: [{ description: "Rz(π)·Ry(π) = diag(−i, i)·[[0, −1], [1, 0]] = [[0, i], [i, 0]] = $i\\cdot X$. The two matrices differ by the global phase i, which no measurement can detect, so the decomposition holds." }],
    finalAnswer: "Yes: the product works out to $i\\cdot X$, which is $X$ up to an undetectable global phase.",
  },
  explanation: {
    correctIdea: "A decomposition is checked at the level of the operators, comparing all four matrix entries and allowing one overall phase factor, not by trying a few input states.",
    whyCorrect: "The product evaluates to $i\\cdot X$. An overall factor such as $i$ changes no measurement probability, so the product and $X$ act the same on every state.",
    whyWrong: [
      { optionId: "b", text: "Stops at $R_{y}(\\pi)$, which is X only up to a sign on one column, and misreads what the $R_{z}(\\pi)$ is there to fix." },
      { optionId: "c", text: "Treats an operator identity as state-dependent. Two matrices agreeing up to phase agree on every input." },
      { optionId: "d", text: "Reaches for non-commutativity, which is real but does not break this identity. Reversing the order changes the global phase, not the gate." },
    ],
  },
};
