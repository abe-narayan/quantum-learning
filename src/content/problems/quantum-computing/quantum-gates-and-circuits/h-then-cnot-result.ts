import { StateVector } from "@/lib/quantum/state";
import { HADAMARD, applySingleQubitGate, applyCNOT } from "@/lib/quantum/gates";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const afterH = applySingleQubitGate(StateVector.zero(2), HADAMARD, 0);
const bellState = applyCNOT(afterH, 0, 1);

/** An equal superposition of two basis states, both amplitudes +1/√2. */
function ketLatex(state: StateVector): string {
  const kets = state.probabilities().flatMap((p, i) => (p > 1e-9 ? [`|${state.basisLabel(i)}\\rangle`] : []));
  return `\\tfrac{1}{\\sqrt2}\\left(${kets.join(" + ")}\\right)`;
}

export const hThenCnotResult: MultipleChoiceProblem = {
  meta: {
    slug: "h-then-cnot-result",
    title: "H Then CNOT, Starting From |00⟩",
    course: "quantum-gates-and-circuits",
    lesson: "quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["bell-states", "entanglement", "circuits"],
    prerequisites: ["quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Starting from $|00\\rangle$, apply $H$ to qubit 0, then $\\text{CNOT}(0,1)$. What state results?",
    options: [
      { id: "a", text: `$${ketLatex(bellState)}$` },
      { id: "b", text: "$\\tfrac{1}{\\sqrt2}\\left(|01\\rangle + |10\\rangle\\right)$" },
      { id: "c", text: `$${ketLatex(afterH)}$` },
      { id: "d", text: "$|11\\rangle$" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "This is what comes out if the CNOT flips qubit 1 in the branch where qubit 0 is 0. Check which value of the control makes a CNOT flip its target, then apply that to each branch.",
      c: "That's the state right after H, before CNOT is applied. CNOT is what entangles the two qubits.",
      d: "This has no superposition at all. H alone already puts qubit 0 into superposition, so the final state cannot be a single basis state.",
    },
    defaultIncorrectFeedback: "Work through the two steps in order: apply H to qubit 0 first, then CNOT(0,1).",
  },
  hints: [
    { text: "First apply H to qubit 0 of $|00\\rangle$. Qubit 1 is untouched at this step." },
    { text: "$H|0\\rangle = (|0\\rangle +|1\\rangle)/\\sqrt{2}$, so after this step you have a superposition over $|00\\rangle$ and $|10\\rangle$." },
    { text: "Now apply CNOT(0,1): the $|00\\rangle$ term is unaffected (control 0); the $|10\\rangle$ term flips its target (control 1)." },
  ],
  solution: {
    steps: [
      {
        description: "Apply $H$ to qubit 0 of $|00\\rangle$.",
        latex: "|00\\rangle \\xrightarrow{H \\text{ on } q_0} \\frac{|00\\rangle+|10\\rangle}{\\sqrt2}",
      },
      {
        description: "Apply $\\text{CNOT}(0,1)$: the $|00\\rangle$ term (control 0) is left alone; the $|10\\rangle$ term (control 1) has its target flipped.",
        latex: "\\frac{|00\\rangle+|10\\rangle}{\\sqrt2} \\xrightarrow{\\text{CNOT}(0,1)} \\frac{|00\\rangle+|11\\rangle}{\\sqrt2}",
      },
    ],
    finalAnswer: `$${ketLatex(bellState)}$`,
  },
  explanation: {
    correctIdea: "H puts qubit 0 into superposition first; CNOT then correlates qubit 1 with whichever branch qubit 0 is in.",
    whyCorrect: "Tracing each term through both gates individually reproduces exactly the Bell state $|\\Phi^{+}\\rangle$.",
    whyWrong: [
      { optionId: "b", text: "The $|\\Psi^{+}\\rangle$ pattern would come from a different starting basis state, not $|00\\rangle$." },
      { optionId: "c", text: "This is the state right after H, before CNOT is applied. CNOT is what entangles the pair." },
      { optionId: "d", text: "A single basis state has no superposition at all, but H already put qubit 0 into one." },
    ],
  },
};
