import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const connectingBackToShorsAlgorithm: MultipleChoiceProblem = {
  meta: {
    slug: "connecting-back-to-shors-algorithm",
    title: "Shor's Algorithm Versus VQE Under Noise",
    course: "error-correction-and-fault-tolerance",
    lesson: "quantum-computing/error-correction-and-fault-tolerance/capstone-fault-tolerant-thresholds-and-resource-overhead",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["fault-tolerance", "capstone"],
    prerequisites: ["quantum-computing/error-correction-and-fault-tolerance/capstone-fault-tolerant-thresholds-and-resource-overhead"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Why does factoring a cryptographically relevant number via Shor's algorithm specifically require operating below the fault-tolerance threshold, in a way the variational quantum eigensolver (VQE) does not?",
    options: [
      { id: "a", text: "Shor's needs one long coherent run, with no outer classical optimizer to absorb errors between short runs" },
      { id: "b", text: "Shor's algorithm runs on classical hardware, so quantum error correction does not apply" },
      { id: "c", text: "VQE's variational structure makes it immune to physical errors by design" },
      { id: "d", text: "There is no real difference; the two need identical error-correction resources" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Only the arithmetic before and after period finding is classical. Period finding itself is a quantum circuit built from qubits and gates, so error correction bears on it directly.",
      c: "No quantum algorithm is immune to physical errors. VQE is more structurally tolerant of them, not exempt from them.",
      d: "The two make very different demands: factoring a large number needs a very deep circuit, while VQE uses much shallower ones.",
    },
    defaultIncorrectFeedback: "Recall the specific structural difference (single long circuit vs. many short repeated ones) between the two algorithm families.",
  },
  hints: [
    { text: "Compare the shape of the two computations: how long is a single circuit in each, and how is the final result obtained from the runs?" },
    { text: "VQE averages many measurements and hands the average to a classical optimizer, which changes the circuit's parameters and runs it again. Ask whether period finding has any such loop." },
    { text: "Errors build up with circuit depth. Ask which of the two must get through the deeper circuit in one go, and what outside that circuit could make up for its errors." },
  ],
  solution: {
    steps: [{ description: "Shor's algorithm is one long circuit, so errors build up inside it with nothing outside to absorb them, and they must be corrected as it runs. VQE repeats short circuits and lets a classical optimizer work with the noisy averages." }],
    finalAnswer: "Shor's period-finding circuit must succeed in one long coherent run, with no outer optimizer to absorb its errors.",
  },
  explanation: {
    correctIdea: "Shor's algorithm needs one long circuit to finish without a logical error, while VQE repeats short circuits and works with noisy averages.",
    whyCorrect: "Errors build up along a long circuit. Below threshold, a large enough code can hold them down for as long as Shor's algorithm needs.",
    whyWrong: [
      { optionId: "b", text: "Shor's algorithm is a quantum circuit built from qubits and gates, so error correction bears on it directly." },
      { optionId: "c", text: "No quantum algorithm is immune to physical errors. VQE is more structurally tolerant of them, not exempt." },
      { optionId: "d", text: "Contradicts this course's and Quantum Algorithms II's circuit-depth and error-tolerance comparison, which puts the two families far apart." },
    ],
  },
};
