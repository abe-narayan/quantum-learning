import { StateVector } from "@/lib/quantum/state";
import { HADAMARD, PAULI_X, applySingleQubitGate } from "@/lib/quantum/gates";
import { formatKetLatex } from "@/lib/quantum/format";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const afterFirstH = applySingleQubitGate(StateVector.basis(1, 1), HADAMARD, 0);
const afterX = applySingleQubitGate(afterFirstH, PAULI_X, 0);
const result = applySingleQubitGate(afterX, HADAMARD, 0);

export const hxhIdentity: MultipleChoiceProblem = {
  meta: {
    slug: "hxh-identity",
    title: "The HXH Identity",
    course: "qubits-and-quantum-states",
    lesson: "quantum-computing/qubits-and-quantum-states/building-qubit-circuits",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "multiple-choice",
    tags: ["circuits", "composition", "identities"],
    prerequisites: ["quantum-computing/qubits-and-quantum-states/building-qubit-circuits"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Compute $HXH|1\\rangle$ (apply the rightmost $H$ first, then $X$, then the outer $H$). What state vector results? Keep the overall sign: no measurement on this qubit can see it, but it is part of the result.",
    options: [
      { id: "a", text: `$${formatKetLatex(result)}$` },
      { id: "b", text: "$|1\\rangle$" },
      { id: "c", text: "$|0\\rangle$" },
      { id: "d", text: "$-|0\\rangle$" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "That would mean $HXH$ acts as the identity on $|1\\rangle$. Retrace the middle step: check what $X$ does to $|-\\rangle$ before the second $H$ is applied.",
      c: "$|0\\rangle$ is what $X$ alone does to $|1\\rangle$. The two $H$ gates around it do not cancel each other, so apply all three gates in order.",
      d: "The sign is right, but the basis state is not. Recheck the last step: apply H to whatever $X|-\\rangle$ came out to be, and read off which basis state that lands on.",
    },
    defaultIncorrectFeedback: "Track the state through each gate individually: $|1\\rangle \\to (H)\\to (X)\\to (H)$, the same method the lesson uses for $HZH = X$.",
  },
  hints: [
    { text: "First, apply H to $|1\\rangle$: this gives $|-\\rangle$." },
    { text: "Next, apply $X$ to $|-\\rangle$. Recall $X|0\\rangle = |1\\rangle$ and $X|1\\rangle = |0\\rangle$, applied term by term to $|-\\rangle = (|0\\rangle -|1\\rangle)/\\sqrt{2}$." },
    { text: "Finally, apply H to whatever $X|-\\rangle$ turned out to be." },
  ],
  solution: {
    steps: [
      { description: "$H|1\\rangle = |-\\rangle = \\frac{1}{\\sqrt2}(|0\\rangle-|1\\rangle)$." },
      { description: "$X|-\\rangle$ $= \\frac{1}{\\sqrt2}(X|0\\rangle-X|1\\rangle)$ $= \\frac{1}{\\sqrt2}(|1\\rangle-|0\\rangle)$ $= -|-\\rangle$." },
      { description: "$H(-|-\\rangle) = -H|-\\rangle = -|1\\rangle$, since $H|-\\rangle=|1\\rangle$.", latex: `HXH|1\\rangle = ${formatKetLatex(result)}` },
    ],
    finalAnswer: `$${formatKetLatex(result)}$`,
  },
  explanation: {
    correctIdea: "$HXH = Z$, exactly and with no phase caveat, so applying it to $|1\\rangle$ gives $-|1\\rangle$, which is what $Z|1\\rangle$ gives.",
    whyCorrect: "This is an identity, checkable the same step-by-step way the lesson verifies $HZH = X$, just with the roles of $X$ and $Z$ swapped.",
    whyWrong: [
      { optionId: "b", text: "Drops the sign $X$ produces when it acts on $|-\\rangle$. That −1 is the only difference between this and the right answer: the two are the same physical state, but not the vector $HXH$ returns." },
      { optionId: "c", text: "This is $X|1\\rangle$: it treats the two $H$ gates as cancelling around $X$. They do not, since $HXH = Z$, not $X$." },
      { optionId: "d", text: "Carries the sign through but attaches it to the wrong basis state. $HXH$ sends $|1\\rangle$ back to $|1\\rangle$, negated." },
    ],
  },
};
