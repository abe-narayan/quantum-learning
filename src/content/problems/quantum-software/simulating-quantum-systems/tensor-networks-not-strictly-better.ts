import type { ConceptualProblem } from "@/lib/problems/types";

export const tensorNetworksNotStrictlyBetter: ConceptualProblem = {
  meta: {
    slug: "tensor-networks-not-strictly-better",
    title: "Why 'More Advanced' Doesn't Mean 'Strictly Better' Here",
    course: "simulating-quantum-systems",
    lesson: "quantum-software/simulating-quantum-systems/tensor-network-methods",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["tensor-networks", "conceptual"],
    prerequisites: ["quantum-software/simulating-quantum-systems/tensor-network-methods"],
  },
  question: {
    type: "conceptual",
    prompt: "Explain why state-vector simulation remains the right choice in many situations, even though tensor networks are a more sophisticated technique.",
    placeholder: "Tensor networks trade generality for efficiency, which means...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "entang", "specific structure", "generic state", "trade generality", "conditional",
          "small circuit", "few qubits", "tangled", "mixed up together", "area law", "volume law",
          "small number of qubits", "relies on structure",
        ],
        missingFeedback:
          "Say which property of the state or circuit decides whether a tensor network saves anything.",
      },
      {
        phrases: [
          "only work", "only under", "no advantage", "not save", "doesnt save", "not help", "doesnt help",
          "no benefit", "simpler", "is simple", "safer", "easier", "is easy", "costs even more", "no need",
          "only saves", "safe option", "costs more than", "former is preferable", "not compress",
          "use the state vector", "as much or more", "only help with low", "only with low", "just as big",
          "statevector is cheaper", "state vector is cheaper",
          "dense simulation is cheaper", "more parameters than",
          "gain nothing", "no smaller", "use statevector", "more expensive than",
          "only win for low",
        ],
        missingFeedback:
          "The condition is half of it. The other half is what that means for choosing the plain state vector.",
      },
    ],
    incorrectFeedback: "The claim treats a specialised tool as a general upgrade. Say what condition a tensor network needs before it pays off, then ask what happens when you cannot establish that condition in advance. The answer should end with a recommendation about which method to reach for in that situation, and why.",
    partialFeedback: "The answer should also be explicit that state-vector simulation remains preferable when the entanglement structure is unknown or high.",
    modelAnswers: [
      "Tensor networks trade generality for efficiency: they only help when the state has limited entanglement. If the entanglement is unknown, or the state is generic, there is no advantage to count on, and state-vector simulation is simpler and, for a generic state, at least as efficient, which makes it the better choice rather than the more basic one.",
      "Their advantage is conditional, not universal. For a generic state you get no advantage, and the state vector is simpler to reason about and to implement.",
    ],
  },
  hints: [
    { text: "Tensor networks only help when the state's entanglement is known, or expected, to be limited." },
    { text: "For a state whose entanglement you cannot bound in advance, ask what the machinery buys you, and what it costs in complexity." },
    { text: "Then say which method you would reach for, and why 'more advanced' is not the same thing as 'better here'." },
  ],
  solution: {
    steps: [
      { description: "Tensor networks trade generality for efficiency. They only provide an advantage when the state's entanglement is known, or strongly expected, to be limited." },
      { description: "For a generic state, or a circuit designed to generate entanglement, tensor networks offer no efficiency advantage. When the entanglement structure is not known in advance, no advantage can be counted on." },
      { description: "For a generic state, state-vector simulation is both simpler to implement and reason about, and more economical than an exact tensor-network representation. When the entanglement is unknown, it is the safe choice rather than merely the default one." },
    ],
    finalAnswer: "Tensor networks only help under limited entanglement. For generic states the state vector is smaller as well as simpler, and when the entanglement is unknown it is the safe choice, not merely the more basic one.",
  },
  explanation: {
    correctIdea: "A tensor network saves memory only when the entanglement is limited. Without that, the plain state vector is the simpler choice and no more expensive.",
    whyCorrect: "The compression is conditional on bounded entanglement, so on a state with no such guarantee the tensor network pays for machinery it cannot use. Where the condition fails, a plain state vector is easier to reason about and no more expensive, which makes it the right tool rather than the fallback.",
    whyWrong: ["Assuming tensor networks are simply 'the upgrade' from state-vector simulation misses that their advantage is strictly conditional, not universal."],
  },
};
