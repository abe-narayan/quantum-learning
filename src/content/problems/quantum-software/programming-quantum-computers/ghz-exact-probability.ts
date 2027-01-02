import { QuantumCircuit, runCircuit } from "@/lib/quantum/circuitBuilder";
import type { NumericProblem } from "@/lib/problems/types";

const circuit = new QuantumCircuit(3);
circuit.h(0).cnot(0, 1).cnot(1, 2);
const state = runCircuit(circuit);
const value = state.probabilities()[0];

export const ghzExactProbability: NumericProblem = {
  meta: {
    slug: "ghz-exact-probability",
    title: "Exact P(|000⟩) for the GHZ Circuit",
    course: "programming-quantum-computers",
    lesson: "quantum-software/programming-quantum-computers/writing-your-first-circuit",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["ghz", "circuits"],
    prerequisites: ["quantum-software/programming-quantum-computers/writing-your-first-circuit"],
  },
  question: {
    type: "numeric",
    prompt: "Running .h(0).cnot(0,1).cnot(1,2) from $|000\\rangle$, what is the exact probability of measuring $|000\\rangle$?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.001,
    incorrectFeedback: "The GHZ state is an equal superposition of just two terms. Square the amplitude of the all-zeros term; if you answered a smaller fraction, you may have spread the probability across all eight basis states.",
    nearMisses: [
      { value: 0.125, feedback: "1/8 spreads probability over all eight three-qubit outcomes. Six of them have zero amplitude in the GHZ state." },
      { value: Math.SQRT1_2, tolerance: 0.005, feedback: "$1/\\sqrt{2}$ is the amplitude. Squaring it gives the probability." },
    ],
  },
  hints: [
    { text: "Follow the state one gate at a time. The Hadamard splits $|000\\rangle$ into two branches, and each CNOT flips its target only in a branch where its control is 1." },
    { text: "Only two basis states have nonzero amplitude at the end. Write both down, each with the amplitude the Hadamard gave its branch." },
    { text: "Square the magnitude of the all-zeros amplitude." },
  ],
  solution: {
    steps: [{ description: "The circuit produces $(|000\\rangle + |111\\rangle)/\\sqrt{2}$. The amplitude of $|000\\rangle$ is $1/\\sqrt{2}$, so $P(|000\\rangle) = 0.5$ exactly." }],
    finalAnswer: "0.5",
  },
  explanation: {
    correctIdea: "The exact probability is 0.5, and runCircuit reproduces it up to floating-point rounding. Sampled counts from sampleMeasurements scatter around half the shots.",
    whyCorrect: "The Hadamard splits the amplitude evenly, and the two CNOTs copy that choice onto the other wires without changing its size. $|000\\rangle$ keeps amplitude $1/\\sqrt{2}$, so its probability is exactly one half, with the other half sitting on $|111\\rangle$.",
    whyWrong: ["0.125 shares the probability among all eight outcomes, but six of them have amplitude zero. 0.707 is the amplitude $1/\\sqrt{2}$ before squaring."],
  },
};
