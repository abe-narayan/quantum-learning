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
        phrases: [
          "same result", "same answer", "same output", "the same state", "same final", "same amplitudes",
          "identical", "unchanged", "result is the same", "output is the same", "answer is the same",
          "logical result stays the same", "output stays the same", "answer stays the same",
          "it stays the same", "remains the same", "not change what", "does not change the result",
          "not change the logic", "doesnt change what", "doesnt change the result",
          "doesnt change the logic", "nothing about the computation",
          "just cost", "not changing", "not change computation",
          "not change the computation", "invariant", "unitaries coincide", "state is equal",
          "no logical change",
          "end up with the same",
        ],
        missingFeedback:
          "Say whether the routed circuit and the direct one give the same result, at the level of the amplitudes that come out.",
      },
      {
        phrases: [
          "only cost", "only execution path", "not the logical outcome", "the cost", "cost changes",
          "execution cost", "physical execution", "more gates", "extra gates", "takes longer", "more time",
          "more error", "move back", "moves them back", "them back", "back again", "undo", "undone",
          "relabel", "is exact", "are exact", "exact rewrit",
          "they return", "come back", "comes back", "swapped back", "shuffle them back", "moved back",
          "moving them back", "inverted", "its inverse", "only for moving", "only resource",
          "more expensive", "cost is bigger", "extra steps", "longer circuit", "get reversed", "reversed after",
          "swaps back", "swap back", "slower", "noisier", "more operations", "where they started", "then back",
        ],
        missingFeedback:
          "Give the reason: say what the inserted SWAPs do to the qubits, or what they add to the run.",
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
    { text: "Each SWAP exchanges which wire holds which qubit. Ask where each qubit sits once the whole network has run." },
    { text: "Two things could differ between the routed circuit and the direct one: what comes out, and what it takes to get it. Check each." },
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
    correctIdea: "Routing changes how much the circuit costs to run. The state it produces, with no noise, is the same.",
    whyCorrect: "Inserting SWAPs relabels which physical wire holds which logical qubit and then undoes the relabelling, so the unitary the circuit implements is untouched: routed and direct give the same amplitudes, while the routed version costs more gates.",
    whyWrong: ["Assuming transpilation could subtly alter the computed answer misunderstands that SWAP-network insertion is a provably exact rewriting, not an approximation."],
  },
};
