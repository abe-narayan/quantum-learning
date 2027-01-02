import { StateVector } from "@/lib/quantum/state";
import { applySingleQubitGate, applyCNOT, HADAMARD, PAULI_X } from "@/lib/quantum/gates";
import type { NumericProblem } from "@/lib/problems/types";

const bellPair = applyCNOT(applySingleQubitGate(StateVector.zero(2), HADAMARD, 0), 0, 1);
const encoded01 = applySingleQubitGate(bellPair, PAULI_X, 0);
const decoded01 = applySingleQubitGate(applyCNOT(encoded01, 0, 1), HADAMARD, 0);
const probabilityOf01 = decoded01.probabilities()[1]; // index 1 = |01>

export const superdense01MessageDecodeProbability: NumericProblem = {
  meta: {
    slug: "superdense-01-message-decode-probability",
    title: "Verifying the 01 Row of Superdense Coding",
    course: "quantum-gates-and-circuits",
    lesson: "quantum-computing/quantum-gates-and-circuits/superdense-coding",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["superdense-coding", "bell-states", "measurement"],
    prerequisites: ["quantum-computing/quantum-gates-and-circuits/superdense-coding"],
  },
  question: {
    type: "numeric",
    prompt:
      "Alice wants to send message $01$: she applies $X$ to her half (qubit 0, the left digit) of the shared Bell pair $|\\Phi^+\\rangle=\\frac{1}{\\sqrt2}(|00\\rangle+|11\\rangle)$, sends it to Bob, and Bob runs his decode circuit ($\\text{CNOT}(0,1)$ then $H$ on qubit 0). What is Bob's probability of measuring the joint outcome $|01\\rangle$?",
    inputHint: "as a decimal between 0 and 1",
  },
  answer: {
    type: "numeric",
    value: probabilityOf01,
    tolerance: 0.01,
    incorrectFeedback:
      "Run the same three steps as the lesson's worked example row, but with $X$ alone rather than $Z$ then $X$: prepare the Bell pair, encode, then decode. If your probability came out at a half, check that you applied $H$ after the CNOT; if it came out at a quarter, check the order of those two gates.",
    nearMisses: [
      {
        value: 0.5,
        feedback:
          "A half means the decode stopped early: after the CNOT alone the state is $(|01\\rangle+|11\\rangle)/\\sqrt2$. Apply $H$ to qubit 0 to finish.",
      },
      { value: 0.25, feedback: "0.25 spreads weight over all four outcomes, which is what running $H$ before the CNOT gives. Bob's circuit is the exact inverse of the preparation circuit, so its gates come in the reverse order: CNOT first, then $H$." },
    ],
  },
  hints: [
    { text: "Trace the state through Alice's step first. Applying $X$ to one half of a Bell pair turns it into a different Bell state; write out which one before Bob does anything." },
    { text: "Bob's decode circuit, CNOT then $H$ on the first qubit, is the exact inverse of the circuit that built the Bell pair. It therefore maps each of the four Bell states to a distinct computational basis state." },
    { text: "After Alice's step the pair is in $|\\Psi^+\\rangle=\\frac{1}{\\sqrt2}(|01\\rangle+|10\\rangle)$. Apply Bob's CNOT and then $H$ to it, and see how much amplitude ends on $|01\\rangle$." },
  ],
  solution: {
    steps: [
      { description: "Shared pair: $|\\Phi^+\\rangle=\\frac{1}{\\sqrt2}(|00\\rangle+|11\\rangle)$." },
      { description: "Alice applies $X$ to qubit 0 (encoding message $01$).", latex: "\\begin{aligned} &X\\otimes I\\,|\\Phi^+\\rangle \\\\ &= \\frac{1}{\\sqrt2}(|10\\rangle+|01\\rangle) \\\\ &= |\\Psi^+\\rangle \\end{aligned}" },
      { description: "Bob applies $\\text{CNOT}(0,1)$ then $H$ on qubit 0.", latex: `\\begin{aligned} &\\frac{|10\\rangle+|01\\rangle}{\\sqrt2} \\\\ &\\xrightarrow{\\text{CNOT}(0,1)} \\frac{|11\\rangle+|01\\rangle}{\\sqrt2} \\\\ &\\xrightarrow{H\\text{ on }q_0} |01\\rangle \\\\ &P(01) = ${probabilityOf01.toFixed(2)} \\end{aligned}` },
    ],
    finalAnswer: `$P(01) = ${probabilityOf01.toFixed(2)}$: Bob recovers message $01$ with certainty.`,
  },
  explanation: {
    correctIdea: "Bob's decode circuit exactly inverts the Bell-pair-preparation circuit, so every one of Alice's four possible messages decodes to the matching computational basis state with certainty.",
    whyCorrect: "$X$ turns $|\\Phi^+\\rangle$ into $|\\Psi^+\\rangle$, and Bob's circuit, the preparation run backwards, sends $|\\Psi^+\\rangle$ to $|01\\rangle$ alone.",
    whyWrong: ["A probability less than 1 would indicate a circuit-order or gate mistake: this protocol recovers every message with exact certainty, not merely high probability."],
  },
};
