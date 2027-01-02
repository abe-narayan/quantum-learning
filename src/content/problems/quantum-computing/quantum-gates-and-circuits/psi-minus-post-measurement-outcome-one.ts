import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";
import { measureQubit } from "@/lib/quantum/measurement";
import { formatKetLatex } from "@/lib/quantum/format";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const psiMinus = new StateVector([Complex.ZERO, new Complex(Math.SQRT1_2), new Complex(-Math.SQRT1_2), Complex.ZERO]); // (|01⟩-|10⟩)/√2
const result = measureQubit(psiMinus, 0, 0.9); // random >= P(qubit0=0)=0.5, forces outcome 1
const collapsed = result.collapsed;
const stillSuperposed = psiMinus; // wrong guess: state unchanged
const wrongOutcomeCollapse = measureQubit(psiMinus, 0, 0.1).collapsed; // wrong guess: the outcome-0 collapse instead

export const psiMinusPostMeasurementOutcomeOne: MultipleChoiceProblem = {
  meta: {
    slug: "psi-minus-post-measurement-outcome-one",
    title: "Collapsing |Ψ−⟩ After Measuring Qubit 0",
    course: "quantum-gates-and-circuits",
    lesson: "quantum-computing/quantum-gates-and-circuits/multi-qubit-measurement",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "multiple-choice",
    tags: ["partial-measurement", "entanglement", "collapse"],
    prerequisites: ["quantum-computing/quantum-gates-and-circuits/multi-qubit-measurement"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "For $|\\Psi^-\\rangle = \\frac{1}{\\sqrt2}(|01\\rangle-|10\\rangle)$, qubit 0 (the left digit) is measured and the outcome is 1. What is the post-measurement state?",
    options: [
      { id: "a", text: `$${formatKetLatex(collapsed)}$` },
      { id: "b", text: `$${formatKetLatex(stillSuperposed)}$` },
      { id: "c", text: `$${formatKetLatex(wrongOutcomeCollapse)}$` },
      { id: "d", text: "$-\\tfrac{1}{\\sqrt2}|10\\rangle$" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "The state cannot stay in superposition once an outcome is observed. Only the terms consistent with qubit 0 = 1 survive.",
      c: "That is the collapse for outcome 0: in the term it keeps, qubit 0's digit, the left one, is 0. The outcome here was 1.",
      d: "The length of this state is wrong: its total probability is only 1/2. Its coefficient is copied straight from $|\\Psi^{-}\\rangle$, without the division by $\\sqrt{P(1)}$ that brings the total back to 1.",
    },
    defaultIncorrectFeedback: "Only the basis term(s) with qubit 0 = 1 can survive; zero out the rest and renormalize what's left.",
  },
  hints: [
    { text: "Take the two terms of $|\\Psi^{-}\\rangle$ one at a time and read the digit each has for qubit 0, the left digit." },
    { text: "Remove the term whose qubit 0 digit does not match the outcome. Keep the other with its coefficient, sign included." },
    { text: "Renormalize the surviving amplitude by dividing by $\\sqrt{P(1)}=\\sqrt{1/2}$, where $P(1)$ is the probability that qubit 0 reads 1." },
  ],
  solution: {
    steps: [
      { description: "Only the $|10\\rangle$ term has qubit 0 = 1; the $|01\\rangle$ term is zeroed out." },
      {
        description: "Renormalize the surviving amplitude, $-\\frac{1}{\\sqrt2}$, by dividing by $\\sqrt{P(1)}=\\sqrt{1/2}$.",
        latex: "\\frac{-1/\\sqrt2}{\\sqrt{1/2}} = -1",
      },
    ],
    finalAnswer: `$${formatKetLatex(collapsed)}$`,
  },
  explanation: {
    correctIdea: "Measuring outcome 1 zeros out the $|01\\rangle$ term and renormalizes the surviving $|10\\rangle$ term, including its original minus sign.",
    whyCorrect: "The $|10\\rangle$ term's original amplitude, $-1/\\sqrt{2}$, divided by $\\sqrt{1/2}$, gives −1, a global phase on $|10\\rangle$ and so physically the same measured state as $|10\\rangle$.",
    whyWrong: [
      { optionId: "b", text: "Keeps the superposition alive, which ignores that observing an outcome is what collapse means." },
      { optionId: "c", text: "This is the collapse for outcome 0: it renormalizes the $|01\\rangle$ term instead of the $|10\\rangle$ term." },
      { optionId: "d", text: "Drops the renormalization step. The surviving amplitude $-1/\\sqrt{2}$ has to be divided by $\\sqrt{P(1)}$ so the collapsed state has total probability 1." },
    ],
  },
};
