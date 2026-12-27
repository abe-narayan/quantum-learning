import type { NumericProblem } from "@/lib/problems/types";

const overheadPerLogicalQubit = 1000;
const logicalQubits = 10;
const value = overheadPerLogicalQubit * logicalQubits;

export const physicalQubitsFor10Logical: NumericProblem = {
  meta: {
    slug: "physical-qubits-for-10-logical",
    title: "Physical Qubits Needed for 10 Logical Qubits",
    course: "noise-decoherence-and-scaling",
    lesson: "quantum-hardware/noise-decoherence-and-scaling/roadmaps-to-fault-tolerance",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["fault-tolerance"],
    prerequisites: ["quantum-hardware/noise-decoherence-and-scaling/roadmaps-to-fault-tolerance"],
  },
  question: {
    type: "numeric",
    prompt: "Using a representative estimate of 1000 physical qubits per logical qubit, how many physical qubits would a 10-logical-qubit fault-tolerant algorithm need?",
    inputHint: "as a number",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 10,
    incorrectFeedback: "Multiply 1000 physical qubits per logical qubit by 10 logical qubits.",
    nearMisses: [
      { value: 1000, feedback: "1000 is the overhead for a single logical qubit. Ten of them cost ten times that." },
      { value: 10, tolerance: 0.5, feedback: "10 is the logical qubit count. Each one is encoded across about a thousand physical qubits." },
    ],
  },
  hints: [
    { text: "The overhead is quoted per logical qubit, so it multiplies the logical count rather than being shared across it." },
    { text: "Multiply the two figures. Sanity check: 50 logical qubits at the same ratio would need 50,000 physical qubits, so yours should come out five times smaller." },
  ],
  solution: {
    steps: [{ description: "1000 × 10 = 10,000 physical qubits." }],
    finalAnswer: "10,000",
  },
  explanation: {
    correctIdea: "A 10-logical-qubit target already needs a device far larger than most current ones.",
    whyCorrect: "Direct multiplication: 1000 physical qubits per logical qubit times 10 logical qubits. The 1000-to-1 ratio is an illustrative figure, and real estimates depend on the code, the target logical error rate and the physical error rate.",
    whyWrong: ["Confusing logical and physical qubit counts (answering just 10) misses the overhead multiplier."],
  },
};
