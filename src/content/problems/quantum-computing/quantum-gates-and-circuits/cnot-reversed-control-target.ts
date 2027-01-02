import { StateVector } from "@/lib/quantum/state";
import { applyCNOT } from "@/lib/quantum/gates";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const input = StateVector.basis(2, 0b01); // |01⟩
const correct = applyCNOT(input, 1, 0); // control = qubit 1, target = qubit 0
const unaffected = input; // wrong guess: treating it as a no-op
const bitOrderReversed = StateVector.basis(2, 0b10); // wrong guess: reading the label's bit order backwards

/** Every state here is a single basis state with amplitude 1. */
function ketLatex(state: StateVector): string {
  return `|${state.basisLabel(state.probabilities().findIndex((p) => p > 0.5))}\\rangle`;
}

export const cnotReversedControlTarget: MultipleChoiceProblem = {
  meta: {
    slug: "cnot-reversed-control-target",
    title: "CNOT With the Control and Target Swapped",
    course: "quantum-gates-and-circuits",
    lesson: "quantum-computing/quantum-gates-and-circuits/controlled-gates-and-cnot",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["cnot", "control-target"],
    prerequisites: ["quantum-computing/quantum-gates-and-circuits/controlled-gates-and-cnot"],
  },
  question: {
    type: "multiple-choice",
    prompt: "What is $\\text{CNOT}(\\text{control}=1,\\text{target}=0)$ applied to $|01\\rangle$? Qubit 0 is the left digit.",
    options: [
      { id: "a", text: `$${ketLatex(correct)}$` },
      { id: "b", text: `$${ketLatex(unaffected)}$` },
      { id: "c", text: `$${ketLatex(bitOrderReversed)}$` },
      { id: "d", text: "$|00\\rangle$" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "This assumes nothing happens. Qubit 1 is the control here and it equals 1, so the target does flip.",
      c: "This reverses the bit order of the label. Qubit 0 is the left digit and qubit 1 the right digit, and only qubit 0, the target, changes here.",
      d: "This changes qubit 1, the control, and leaves the target alone. On a basis state CNOT flips only the target, and only when the control is 1.",
    },
    defaultIncorrectFeedback: "Identify qubit 1's value first (it's the control here), then decide whether qubit 0 (the target) flips.",
  },
  hints: [
    { text: "In $|01\\rangle$, qubit 0 = 0 and qubit 1 = 1." },
    { text: "The control here is qubit 1, and in $|01\\rangle$ that qubit equals 1, so the target does flip." },
    { text: "The target is qubit 0: it flips from 0 to 1." },
  ],
  solution: {
    steps: [
      { description: "In $|01\\rangle$, qubit 0 = 0 and qubit 1 = 1." },
      { description: "Control = qubit 1 = 1, so the target (qubit 0) flips: $0 \\to 1$." },
    ],
    finalAnswer: `$${ketLatex(correct)}$`,
  },
  explanation: {
    correctIdea: "Which qubit is the control and which is the target is an explicit choice, and swapping them changes the gate's action.",
    whyCorrect: "With qubit 1 as control (value 1), the target qubit 0 flips, turning $|01\\rangle$ into $|11\\rangle$.",
    whyWrong: [
      { optionId: "b", text: "Leaves the state untouched, which ignores that qubit 1, the control here, is 1: the flip does occur." },
      { optionId: "c", text: "Swaps which digit stands for which qubit. Qubit 0 is the left digit, and it is the only one that changes value." },
      { optionId: "d", text: "Flips the control and leaves the target alone. On a basis state CNOT flips only the target, and only when the control is 1." },
    ],
  },
};
