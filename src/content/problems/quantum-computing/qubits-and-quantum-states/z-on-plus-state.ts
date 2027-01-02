import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";
import { PAULI_Z, applySingleQubitGate } from "@/lib/quantum/gates";
import { formatKetLatex } from "@/lib/quantum/format";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const plusState = new StateVector([new Complex(Math.SQRT1_2), new Complex(Math.SQRT1_2)]);
const result = applySingleQubitGate(plusState, PAULI_Z, 0);

export const zOnPlusState: MultipleChoiceProblem = {
  meta: {
    slug: "z-on-plus-state",
    title: "Z Applied to |+⟩",
    course: "qubits-and-quantum-states",
    lesson: "quantum-computing/qubits-and-quantum-states/quantum-gates",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["gates", "pauli-z", "bloch-sphere"],
    prerequisites: ["quantum-computing/qubits-and-quantum-states/quantum-gates"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Compute $Z|+\\rangle$ by matrix multiplication. What state is this?",
    options: [
      { id: "a", text: `$${formatKetLatex(result)}$` },
      { id: "b", text: "$|0\\rangle$" },
      { id: "c", text: "$\\tfrac{1}{\\sqrt2}|0\\rangle + \\tfrac{i}{\\sqrt2}|1\\rangle$" },
      { id: "d", text: `$${formatKetLatex(plusState)}$` },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Z leaves $|0\\rangle$ alone, but $|+\\rangle$ is a superposition of $|0\\rangle$ and $|1\\rangle$, and Z flips the sign of the $|1\\rangle$ term.",
      c: "$|{+i}\\rangle$ comes from applying S, not Z. Z multiplies the $|1\\rangle$ coefficient by −1 (a real number), not by i.",
      d: "This is $|+\\rangle$ itself, unchanged. Z fixes only $|0\\rangle$ and $|1\\rangle$, and $|+\\rangle$ is neither of those.",
    },
    defaultIncorrectFeedback: "Write $|+\\rangle$ as a column vector and multiply by Z's matrix directly: Z flips the sign of the second entry only.",
  },
  hints: [
    { text: "$Z = \\operatorname{diag}(1, -1)$: it leaves the $|0\\rangle$ coefficient alone and multiplies the $|1\\rangle$ coefficient by −1." },
    { text: "$|+\\rangle = (1/\\sqrt{2})|0\\rangle  +(1/\\sqrt{2})|1\\rangle$, so only the second term's sign flips." },
    { text: "Once you have the resulting column vector, write it back as a combination of $|0\\rangle$ and $|1\\rangle$ and compare it with the options." },
  ],
  solution: {
    steps: [
      { description: "Write $|+\\rangle$ as a column vector and apply $Z=\\begin{pmatrix}1&0\\\\0&-1\\end{pmatrix}$.", latex: "Z|+\\rangle = \\frac{1}{\\sqrt2}\\begin{pmatrix}1&0\\\\0&-1\\end{pmatrix}\\begin{pmatrix}1\\\\1\\end{pmatrix} = \\frac{1}{\\sqrt2}\\begin{pmatrix}1\\\\-1\\end{pmatrix}" },
      { description: "This is exactly the state $|-\\rangle$." },
    ],
    finalAnswer: `$${formatKetLatex(result)} = |-\\rangle$`,
  },
  explanation: {
    correctIdea: "Z rotates the Bloch vector by $\\pi$ about the $z$-axis, which fixes the poles and flips the sign of the $x$ and $y$ components, sending $|+\\rangle$ $(x = +1)$ to $|-\\rangle$ $(x = -1)$.",
    whyCorrect: "Direct matrix multiplication confirms the sign flip only touches the $|1\\rangle$ coefficient, turning + into −.",
    whyWrong: [
      { optionId: "b", text: "Keeps only the $|0\\rangle$ term. Z leaves that coefficient alone but still acts on the $|1\\rangle$ term rather than deleting it." },
      { optionId: "c", text: "Applies a factor of i to the $|1\\rangle$ coefficient, which is what S does. Z applies −1." },
      { optionId: "d", text: "Leaves $|+\\rangle$ untouched, generalizing from Z fixing the poles. $|+\\rangle$ is neither pole." },
    ],
  },
};
