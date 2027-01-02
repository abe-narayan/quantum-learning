import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const surfaceCodeDistanceScaling: MultipleChoiceProblem = {
  meta: {
    slug: "surface-code-distance-scaling",
    title: "How Does Reaching a Larger Distance Change the Construction?",
    course: "error-correction-and-fault-tolerance",
    lesson: "quantum-computing/error-correction-and-fault-tolerance/surface-codes-a-conceptual-introduction",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["surface-codes"],
    prerequisites: ["quantum-computing/error-correction-and-fault-tolerance/surface-codes-a-conceptual-introduction"],
  },
  question: {
    type: "multiple-choice",
    prompt: "An engineer wants to go from distance 3 to distance 5. What has to be built for a surface code, compared with the same step for the Shor-code family?",
    options: [
      { id: "a", text: "Surface code: a larger grid of the same repeated stabilizer pattern; Shor-style: bigger or concatenated blocks with ever wider checks, or a new design" },
      { id: "b", text: "Both codes: a new hand-designed construction at each distance, with no reusable pattern" },
      { id: "c", text: "Both codes: a larger block built by repeating the same local stabilizer pattern" },
      { id: "d", text: "Surface code: a fresh stabilizer design at each distance; Shor-style: a bigger block of the same repeated pattern" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "This misses the surface code's structural advantage: a larger grid reuses the identical local stabilizer pattern.",
      c: "A Shor-style code can be enlarged (d blocks of d qubits gives distance d), but its X checks then span 2d qubits. What grows is not a repeat of one local pattern.",
      d: "Look again at the surface code. Its vertex and face checks are the same local operators at every distance, weight 4 in the bulk and smaller at the patch's boundary, so a larger distance asks for no fresh stabilizer design.",
    },
    defaultIncorrectFeedback: "Ask, for each family, whether the stabilizer operators themselves change when the distance goes up, or only how many of them there are.",
  },
  hints: [
    { text: "Look at the widest check in each code: how many qubits does it touch at distance 3, and at distance 5?" },
    { text: "Concatenating the Shor code gives bigger blocks, but its outer checks stretch across more qubits at each level." },
    { text: "Now check the surface code the same way: on a bigger grid, do its vertex and face checks touch more qubits, or are there only more of them?" },
  ],
  solution: {
    steps: [{ description: "Surface codes scale by repeating an identical local pattern on a bigger grid; Shor-style codes reach higher distance only with wider checks, through bigger or concatenated blocks, or by a new design." }],
    finalAnswer: "The surface code needs only a bigger grid of the same stabilizer pattern; Shor-style codes need bigger or concatenated blocks with wider checks, or a new design.",
  },
  explanation: {
    correctIdea: "A surface code reaches a larger distance with the same local checks on a bigger grid, while a Shor-style code's checks widen with the distance. That, more than the qubit count at any one distance, is the surface code's advantage.",
    whyCorrect: "The vertex and face checks are the same local operators at distance 3 and at distance 21, weight 4 in the bulk and weight 3 or 2 where a finite patch's boundary truncates them; only how many of them there are changes. What matters is that the weight is bounded by a constant that does not grow with the distance. A Shor-style code can be enlarged too, with d blocks of d qubits or by concatenation, but its X checks widen as it goes, so each step up is a different measurement rather than more of the same tiling.",
    whyWrong: [
      { optionId: "b", text: "Misses the surface code's structural advantage: a bigger grid reuses the identical local stabilizer pattern." },
      { optionId: "c", text: "Credits the Shor-code family with a repeating local pattern it does not have. Its Z checks stay weight 2 as the blocks grow, but its X checks span two whole blocks and widen with them." },
      { optionId: "d", text: "Swaps the two families. It is the surface code whose stabilizers are the same local checks at every distance, with a weight fixed by the tile rather than by the code size." },
    ],
  },
};
