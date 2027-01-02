import { StateVector } from "@/lib/quantum/state";
import { HADAMARD, applySingleQubitGate, applyCNOT } from "@/lib/quantum/gates";
import type { NumericProblem } from "@/lib/problems/types";

const afterH = applySingleQubitGate(StateVector.basis(2, 0b01), HADAMARD, 0);
const result = applyCNOT(afterH, 0, 1);
const probabilityOf01 = result.probabilities()[0b01];

export const psiPlusFromZeroOneProbability: NumericProblem = {
  meta: {
    slug: "psi-plus-from-zero-one-probability",
    title: "Deriving |Ψ+⟩ From |01⟩",
    course: "quantum-gates-and-circuits",
    lesson: "quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["bell-states", "entanglement", "measurement"],
    prerequisites: ["quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement"],
  },
  question: {
    type: "numeric",
    prompt:
      "Starting from $|01\\rangle$, apply $H$ to qubit 0, then $\\text{CNOT}(0,1)$ (control 0, target 1). Qubit 0 is the left digit. What is the probability of measuring $|01\\rangle$ in the resulting state?",
    inputHint: "as a decimal between 0 and 1",
  },
  answer: {
    type: "numeric",
    value: probabilityOf01,
    tolerance: 0.01,
    incorrectFeedback: "Trace $|01\\rangle$ through H on qubit 0 first, then through CNOT(0,1), before applying the Born rule.",
    nearMisses: [
      { value: 0.25, feedback: "0.25 treats all four outcomes as equally likely, as they would be with a Hadamard on each qubit. Here $H$ acts on qubit 0 only, and the CNOT only moves amplitude between basis states, so not all four outcomes can get weight." },
      { value: 1, feedback: "Certainty would mean the circuit ends in a single basis state. The Hadamard puts qubit 0 into a superposition, and the CNOT keeps its two terms separate." },
    ],
  },
  hints: [
    { text: "Apply the gates one at a time. $H$ acts on qubit 0, the left digit, and sends $|0\\rangle$ to $(|0\\rangle+|1\\rangle)/\\sqrt{2}$; qubit 1 stays at 1." },
    { text: "CNOT(0,1): the $|01\\rangle$ term (control 0) is unaffected; the $|11\\rangle$ term (control 1) has its target, qubit 1, flipped." },
    { text: "Write the state after both gates, find the coefficient of $|01\\rangle$ in it, and apply the Born rule: the probability is the squared magnitude of that coefficient." },
  ],
  solution: {
    steps: [
      {
        description: "Apply $H$ to qubit 0 of $|01\\rangle$.",
        latex: "|01\\rangle \\xrightarrow{H \\text{ on } q_0} \\frac{|01\\rangle+|11\\rangle}{\\sqrt2}",
      },
      {
        description: "Apply $\\text{CNOT}(0,1)$: the $|01\\rangle$ term is unaffected (control 0); the $|11\\rangle$ term has its target flipped (control 1).",
        latex: "\\frac{|01\\rangle+|11\\rangle}{\\sqrt2} \\xrightarrow{\\text{CNOT}(0,1)} \\frac{|01\\rangle+|10\\rangle}{\\sqrt2} = |\\Psi^+\\rangle",
      },
      { description: "Apply the Born rule to the $|01\\rangle$ term.", latex: "P(01) = \\left(\\frac{1}{\\sqrt2}\\right)^2 = \\frac12" },
    ],
    finalAnswer: "$P(01) = 0.5$",
  },
  explanation: {
    correctIdea: "The H-then-CNOT recipe applied to $|01\\rangle$ produces $|\\Psi^{+}\\rangle = (|01\\rangle +|10\\rangle)/\\sqrt{2}$, the same 'both terms equally likely' structure as $|\\Phi^{+}\\rangle$.",
    whyCorrect: "Tracing $|01\\rangle$ through both gates individually gives exactly $|\\Psi^{+}\\rangle$, whose two nonzero terms each have probability 1/2.",
    whyWrong: [
      "Assuming all four two-qubit outcomes are equally likely (25% each) ignores that $|00\\rangle$ and $|11\\rangle$ have zero amplitude in this particular resulting state.",
    ],
  },
};
