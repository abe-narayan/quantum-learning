import { StateVector } from "@/lib/quantum/state";
import { applySingleQubitGate, applyCNOT, HADAMARD } from "@/lib/quantum/gates";
import { measureQubit } from "@/lib/quantum/measurement";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const ghzStep0 = StateVector.zero(3);
const ghzStep1 = applySingleQubitGate(ghzStep0, HADAMARD, 0);
const ghzStep2 = applyCNOT(ghzStep1, 0, 1);
const ghzStep3 = applyCNOT(ghzStep2, 0, 2);
const measured = measureQubit(ghzStep3, 0, 0.9); // forces outcome 1

/** The collapsed state is a single basis state with amplitude 1. */
function ketLatex(state: StateVector): string {
  return `|${state.basisLabel(state.probabilities().findIndex((p) => p > 0.5))}\\rangle`;
}

export const ghzCollapseAfterMeasuringQubitZero: MultipleChoiceProblem = {
  meta: {
    slug: "ghz-collapse-after-measuring-qubit-zero",
    title: "Collapsing the GHZ State by Measuring Qubit 0",
    course: "quantum-gates-and-circuits",
    lesson: "quantum-computing/quantum-gates-and-circuits/building-quantum-circuits",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["ghz", "measurement", "collapse"],
    prerequisites: ["quantum-computing/quantum-gates-and-circuits/building-quantum-circuits"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "You measure qubit 0 of the GHZ state $\\frac{1}{\\sqrt2}(|000\\rangle+|111\\rangle)$ and get outcome 1. What does the full 3-qubit state become?",
    options: [
      { id: "a", text: `$${ketLatex(measured.collapsed)}$` },
      { id: "b", text: "$|100\\rangle$" },
      {
        id: "c",
        text: "$\\tfrac12\\left(|100\\rangle + |101\\rangle + |110\\rangle + |111\\rangle\\right)$",
      },
      { id: "d", text: "$\\tfrac{1}{\\sqrt2}\\left(|000\\rangle + |111\\rangle\\right)$, unchanged." },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "This changes only qubit 0 while qubits 1 and 2 stay at $|0\\rangle$. The GHZ state has no such term: in both of its terms all three qubits are equal.",
      c: "This treats qubits 1 and 2 as still undetermined after qubit 0 is measured. The GHZ state has zero amplitude on any outcome where the three qubits disagree, so no such superposition can arise.",
      d: "Measurement is not the identity operation; it collapses the state onto the branch consistent with the observed outcome.",
    },
    defaultIncorrectFeedback: "Only one of the GHZ state's two nonzero terms is consistent with qubit 0 reading 1, and the state collapses onto that term alone.",
  },
  hints: [
    { text: "The GHZ state has only two nonzero terms: $|000\\rangle$ and $|111\\rangle$." },
    { text: "Only one of those two terms has qubit 0 equal to 1." },
    { text: "Measurement collapses the state onto the (renormalized) subspace consistent with the observed outcome, which here is a single surviving term." },
  ],
  solution: {
    steps: [
      { description: "Of the GHZ state's two nonzero terms, only $|111\\rangle$ has qubit 0 equal to 1; $|000\\rangle$ is eliminated." },
      { description: "The state collapses onto the single surviving term, renormalized (the survivor has amplitude $1/\\sqrt2$ before rescaling, and rescaling makes it 1).", latex: `${ketLatex(measured.collapsed)}` },
    ],
    finalAnswer: `$${ketLatex(measured.collapsed)}$. All three qubits become determined and equal.`,
  },
  explanation: {
    correctIdea: "Because the GHZ state's only two possibilities have all three qubits agreeing, measuring even one qubit instantly determines the definite state of all three.",
    whyCorrect: "This is exactly the three-party correlation the lesson describes: measuring any one qubit of a GHZ state tells you, with certainty, what the other two are.",
    whyWrong: [
      { optionId: "b", text: "Flips qubit 0 and leaves the other two behind. The GHZ state has no branch where the three qubits disagree, so this term had zero amplitude to begin with." },
      { optionId: "c", text: "Leaves qubits 1 and 2 undetermined. Three of those four terms were never in the state at all." },
      { optionId: "d", text: "Treats measurement as leaving the state alone. It projects onto the branch consistent with the outcome." },
    ],
  },
};
