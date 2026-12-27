import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const spinQubitScalabilitySource: MultipleChoiceProblem = {
  meta: {
    slug: "spin-qubit-scalability-source",
    title: "Where Does Spin Qubits' Scalability Argument Come From?",
    course: "physical-qubit-platforms",
    lesson: "quantum-hardware/physical-qubit-platforms/spin-qubits",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "multiple-choice",
    tags: ["spin-qubits"],
    prerequisites: ["quantum-hardware/physical-qubit-platforms/spin-qubits"],
  },
  question: {
    type: "multiple-choice",
    prompt: "What is the specific scalability argument that distinguishes spin qubits from the other qubit platforms?",
    options: [
      { id: "a", text: "Small devices compatible with the existing semiconductor tooling" },
      { id: "b", text: "Coherence times longer than any other platform" },
      { id: "c", text: "The fastest two-qubit gates of any platform" },
      { id: "d", text: "All-to-all connectivity through a shared vibrational mode" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Trapped ions and neutral atoms claim the longest coherence times, not spin qubits specifically.",
      c: "Superconducting qubits are the fastest of the common platforms, and in any case raw gate speed is a quality claim rather than a scaling one.",
      d: "A shared vibrational mode is what gives trapped ions all-to-all connectivity. Spin qubits couple to their immediate neighbors on the chip.",
    },
    defaultIncorrectFeedback: "The scalability claim specific to spin qubits is about how a large machine would get built, not about how well any single qubit performs.",
  },
  hints: [
    { text: "Coherence time and gate speed describe how good one qubit is. The question asks about a different kind of claim." },
    { text: "Ask which industry already knows how to make billions of tiny devices, and what that would mean for building a large quantum machine." },
  ],
  solution: {
    steps: [{ description: "Spin qubits' distinct scalability pitch is small device size enabling reuse of existing semiconductor fabrication tooling, not a coherence-time or gate-speed claim." }],
    finalAnswer: "Small devices compatible with existing semiconductor tooling",
  },
  explanation: {
    correctIdea: "Each platform has a different central argument. Spin qubits argue from manufacturing, not from record coherence or gate speed.",
    whyCorrect: "The argument is about the manufacturing pipeline rather than about qubit quality. A spin qubit is small enough to be made with tooling that already exists at industrial scale, which is a different kind of claim from a coherence-time or gate-speed record.",
    whyWrong: [
      { optionId: "b", text: "Longest coherence time is trapped ions' and neutral atoms' claim, not spin qubits'." },
      { optionId: "c", text: "Reads a gate-quality record as a scaling argument, and attributes to spin qubits a speed claim that belongs to superconducting circuits." },
      { optionId: "d", text: "Borrows trapped ions' shared-mode connectivity. Spin qubits couple to their nearest neighbors on the chip instead." },
    ],
  },
};
