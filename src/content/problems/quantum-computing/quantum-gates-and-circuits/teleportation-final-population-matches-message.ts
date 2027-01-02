import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";
import { applySingleQubitGate, applyCNOT, HADAMARD, PAULI_X, PAULI_Z } from "@/lib/quantum/gates";
import { measureQubit, qubitMeasurementProbabilities } from "@/lib/quantum/measurement";
import type { NumericProblem } from "@/lib/problems/types";

// Reruns exactly the lesson's own derivation (same message state, same
// forced-outcome-1,1 branch) so the answer is independently engine-computed,
// not copied from the lesson's displayed numbers.
const messageState = new StateVector([new Complex(0.6), new Complex(0, 0.8)]);
const bellPair = applyCNOT(applySingleQubitGate(StateVector.zero(2), HADAMARD, 0), 0, 1);
const initial = messageState.tensor(bellPair);
const afterEntangle = applyCNOT(initial, 0, 1);
const afterHadamard = applySingleQubitGate(afterEntangle, HADAMARD, 0);
const firstMeasurement = measureQubit(afterHadamard, 0, 0.9);
const secondMeasurement = measureQubit(firstMeasurement.collapsed, 1, 0.9);
const bobAfterX = applySingleQubitGate(secondMeasurement.collapsed, PAULI_X, 2);
const bobFinal = applySingleQubitGate(bobAfterX, PAULI_Z, 2);

const bobP1 = qubitMeasurementProbabilities(bobFinal, 2)[1];
const messageP1 = messageState.probabilities()[1];

export const teleportationFinalPopulationMatchesMessage: NumericProblem = {
  meta: {
    slug: "teleportation-final-population-matches-message",
    title: "Checking Bob's Corrected Qubit Against the Original Message",
    course: "quantum-gates-and-circuits",
    lesson: "quantum-computing/quantum-gates-and-circuits/quantum-teleportation",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["teleportation", "measurement", "verification"],
    prerequisites: ["quantum-computing/quantum-gates-and-circuits/quantum-teleportation"],
  },
  question: {
    type: "numeric",
    prompt:
      "The message state in this lesson is $|\\psi\\rangle=0.6|0\\rangle+0.8i|1\\rangle$. After the full teleportation protocol completes (Alice's outcomes both 1, Bob applies $X$ then $Z$), what is $P(1)$ for measuring Bob's corrected qubit?",
    inputHint: "as a decimal between 0 and 1; predict it before computing, then check",
  },
  answer: {
    type: "numeric",
    value: bobP1,
    tolerance: 0.01,
    incorrectFeedback:
      "The correction table exists so that Bob's qubit, after the right correction, is $|\\psi\\rangle$ again, so its measurement statistics match the original message state.",
    nearMisses: [
      { value: 0.36, feedback: "0.36 is $P(0)$ for the message state. The question asks for $P(1)$, which is $|0.8i|^2$." },
      { value: 0.8, feedback: "0.8 is the magnitude of the $|1\\rangle$ amplitude. The Born rule squares it." },
      { value: 0.5, feedback: "A half is what Bob gets averaged over all four branches, before he knows which one happened. Here the branch is known, and applying the table's correction restores the original amplitudes." },
    ],
  },
  hints: [
    { text: "The full derivation is not needed. The lesson already states that the correction recovers $|\\psi\\rangle$ exactly for this branch." },
    { text: "If Bob's corrected qubit equals $|\\psi\\rangle$, its measurement probabilities must match $|\\psi\\rangle$'s own exactly." },
    { text: "$P(1)$ for $|\\psi\\rangle=0.6|0\\rangle+0.8i|1\\rangle$ is $|0.8i|^2$." },
  ],
  solution: {
    steps: [
      { description: "The lesson derives that, for outcomes (1,1), Bob's corrected qubit equals the original message state exactly: applying $X$ then $Z$ (the operator $ZX$) to his branch recovers $|\\psi\\rangle$." },
      { description: "Therefore Bob's qubit's measurement statistics must equal the message state's own.", latex: `P(1)_{\\text{message}} = |0.8i|^2 = ${messageP1.toFixed(2)}` },
      { description: "Directly computing $P(1)$ from Bob's fully-corrected 3-qubit state (marginalizing over his qubit alone) confirms this exactly.", latex: `P(1)_{\\text{Bob}} = ${bobP1.toFixed(4)}` },
    ],
    finalAnswer: `$P(1) = ${bobP1.toFixed(2)}$, matching the original message state exactly.`,
  },
  explanation: {
    correctIdea: "Teleportation reproduces the original state exactly (not approximately) once the right correction is applied, so every measurement statistic of Bob's final qubit matches the original message state's.",
    whyCorrect: "In this branch Bob holds $\\alpha|1\\rangle-\\beta|0\\rangle$. $X$ swaps the two kets and $Z$ puts the sign right, giving back $\\alpha|0\\rangle+\\beta|1\\rangle$ exactly, so $P(1)=|0.8i|^2=0.64$.",
    whyWrong: [
      "A qubit that only approximately matches the message (e.g. giving $P(1)$ close to but not exactly 0.64) would indicate a mistake somewhere in the correction, not the expected outcome of a correctly-run protocol.",
    ],
  },
};
