import type { ConceptualProblem } from "@/lib/problems/types";

export const logicalResultUnchanged: ConceptualProblem = {
  meta: {
    slug: "logical-result-unchanged",
    title: "Does Transpilation Change What a Circuit Computes?",
    course: "compilation-and-hybrid-algorithms",
    lesson: "quantum-software/compilation-and-hybrid-algorithms/quantum-compilation-and-transpilation",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["transpilation", "conceptual"],
    prerequisites: ["quantum-software/compilation-and-hybrid-algorithms/quantum-compilation-and-transpilation"],
  },
  question: {
    type: "conceptual",
    prompt: "Does SWAP-network transpilation change the logical result a circuit computes, or only its physical execution cost? Justify your answer.",
    placeholder: "Think about what each SWAP does to the state, and what the network does afterwards...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["exact", "same result", "identical amplitudes"],
        missingFeedback:
          "Say whether the routed circuit and the direct one give the same result, at the level of the amplitudes that come out.",
      },
      {
        phrases: ["only cost", "only execution path", "not the logical outcome"],
        missingFeedback:
          "Say what transpilation does change, and be explicit that it is not the computed answer.",
      },
    ],
    incorrectFeedback: "Compare the routed circuit's output amplitudes against the direct circuit's: each SWAP only exchanges which wire holds which qubit, and the network exchanges them back. Then separate the two things that could have changed: one of them does, and the other does not.",
    partialFeedback: "Be explicit about which of the two changes: the route the machine takes and what it costs change, while the computed answer is untouched.",
    modelAnswers: [
      "Only the execution cost changes. The routed circuit produces identical amplitudes to the direct version, so the outcome is exact and unaffected; what differs is the gate count and the physical execution path.",
      "It gives the same result. The transpiled version produces exactly the same state, so only cost changes, not the logical outcome.",
    ],
  },
  hints: [
    { text: "Compare the routed circuit's output with the output of a direct, idealized CNOT between the same two qubits." },
    { text: "Each SWAP exchanges which wire holds which qubit, and the network exchanges them back, so no amplitude changes." },
    { text: "So only the physical execution path, and its cost, differs. The logical computation result is identical." },
  ],
  solution: {
    steps: [
      { description: "The routed circuit gives the same final amplitudes as a direct, idealized CNOT between the same qubits, whatever state it starts from." },
      { description: "So transpilation via SWAP-network insertion does not change what the circuit logically computes." },
      { description: "What changes is only the physical execution. More gates are needed (eight SWAPs in the lesson's own example), at real additional cost in time and accumulated error, but the final logical answer is identical." },
    ],
    finalAnswer: "Only the execution cost changes; the logical result is exactly identical, as a direct amplitude comparison confirms.",
  },
  explanation: {
    correctIdea: "This distinguishes 'more expensive' from 'different or wrong', an important distinction for understanding what compilation does and does not affect.",
    whyCorrect: "Inserting SWAPs relabels which physical wire holds which logical qubit and then undoes the relabelling, so the unitary the circuit implements is untouched: routed and direct give the same amplitudes, while the routed version costs more gates.",
    whyWrong: ["Assuming transpilation could subtly alter the computed answer misunderstands that SWAP-network insertion is a provably exact rewriting, not an approximation."],
  },
};
