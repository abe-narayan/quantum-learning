import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const nisqMeaningCheck: MultipleChoiceProblem = {
  meta: {
    slug: "nisq-meaning-check",
    title: "What Does NISQ Describe?",
    course: "noise-decoherence-and-scaling",
    lesson: "quantum-hardware/noise-decoherence-and-scaling/roadmaps-to-fault-tolerance",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "multiple-choice",
    tags: ["fault-tolerance"],
    prerequisites: ["quantum-hardware/noise-decoherence-and-scaling/roadmaps-to-fault-tolerance"],
  },
  question: {
    type: "multiple-choice",
    prompt: "What does 'NISQ' (Noisy Intermediate-Scale Quantum) describe?",
    options: [
      { id: "a", text: "A stage of hardware development: tens to a few thousand noisy, uncorrected qubits" },
      { id: "b", text: "A specific quantum algorithm designed for factoring on today's devices" },
      { id: "c", text: "A permanent theoretical ceiling on how large a quantum computer can get" },
      { id: "d", text: "A specific hardware platform, such as superconducting or trapped-ion qubits" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "NISQ is not the name of an algorithm, and factoring large numbers is expected to need error-corrected hardware. The words noisy and intermediate-scale describe a machine, not a procedure run on it.",
      c: "Intermediate-scale names a size on the way to larger machines, so the term sets no upper limit on what can be built.",
      d: "Superconducting, trapped-ion and neutral-atom machines can all be noisy and of intermediate size, so the term does not pick out one technology.",
    },
    defaultIncorrectFeedback: "NISQ names the current hardware era: devices with tens to a few thousand qubits, lacking full error correction. It is not an algorithm, a platform, or a permanent limit.",
  },
  hints: [
    { text: "Take the name apart: noisy, intermediate-scale, quantum. Ask what kind of thing all three can describe at once." },
    { text: "Intermediate-scale is about how many qubits there are, and noisy is about their errors. Ask whether either one is fixed for good, or can change as machines improve." },
  ],
  solution: {
    steps: [{ description: "NISQ names the current era: noisy, intermediate-scale devices without full error correction. It is a description of where hardware stands now, not an algorithm, a platform, or a permanent ceiling." }],
    finalAnswer: "A stage of hardware development: tens to a few thousand qubits, running without full error correction.",
  },
  explanation: {
    correctIdea: "NISQ is a label for a hardware capability regime, so it names a moment in the technology's development rather than a technique or a theoretical bound.",
    whyCorrect: "The acronym names a period in hardware history, fixed by two facts about present devices: qubit counts from tens to a few thousand, and no full error correction. It picks out neither an algorithm nor a platform, and it asserts nothing about the future.",
    whyWrong: [
      { optionId: "b", text: "Names an algorithm. VQE and QAOA were designed for the NISQ era, but the term describes the machines, not the code run on them." },
      { optionId: "c", text: "Reads a snapshot as a ceiling. NISQ is where hardware is today, with fault tolerance as the stated destination." },
      { optionId: "d", text: "Ties the term to one technology. Superconducting, trapped-ion and neutral-atom devices are all NISQ devices right now." },
    ],
  },
};
