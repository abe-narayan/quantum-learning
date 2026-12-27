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
    prompt: "A surface code's checks are the same two local stabilizer types, the vertex and face operators, whatever the size of the lattice: weight 4 in the bulk, and smaller where a finite patch's boundary truncates them. What does an engineer moving from distance 3 to distance 5 have to build, compared with someone doing the same for the Shor-code family?",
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
      d: "The two families are swapped here. The surface code's vertex and face checks are the same local operators at every distance, weight 4 in the bulk and smaller at the patch's boundary. Concatenating Shor's code does build bigger blocks, but its outer checks span more qubits at each level.",
    },
    defaultIncorrectFeedback: "Ask, for each family, whether the stabilizer operators themselves change when the distance goes up, or only how many of them there are.",
  },
  hints: [
    { text: "A surface code's stabilizer pattern is identical at every grid size; only the grid grows." },
    { text: "Concatenating the Shor code gives bigger blocks, but its outer checks stretch across more qubits at each level." },
    { text: "Ask which family lets an engineer reach distance 5 by repeating work already done, and which has to measure wider checks to get there." },
  ],
  solution: {
    steps: [{ description: "Surface codes scale by repeating an identical local pattern on a bigger grid; Shor-style codes reach higher distance only with wider checks, through bigger or concatenated blocks, or by a new design." }],
    finalAnswer: "The surface code needs only a bigger grid of the same stabilizer pattern; Shor-style codes need bigger or concatenated blocks with wider checks, or a new design.",
  },
  explanation: {
    correctIdea: "This scaling difference, not raw qubit count at any one distance, is the surface code's real structural advantage.",
    whyCorrect: "The vertex and face checks are the same local operators at distance 3 and at distance 21, weight 4 in the bulk and weight 3 or 2 where a finite patch's boundary truncates them; only how many of them there are changes. What matters is that the weight is bounded by a constant that does not grow with the distance. A Shor-style code can be enlarged too, with d blocks of d qubits or by concatenation, but its X checks widen as it goes, so each step up is a different measurement rather than more of the same tiling.",
    whyWrong: [
      { optionId: "b", text: "Misses the surface code's structural advantage: a bigger grid reuses the identical local stabilizer pattern." },
      { optionId: "c", text: "Credits the Shor-code family with a repeating local pattern it does not have. Its Z checks stay weight 2 as the blocks grow, but its X checks span two whole blocks and widen with them." },
      { optionId: "d", text: "Swaps the two families. It is the surface code whose stabilizers are the same local checks at every distance, with a weight fixed by the tile rather than by the code size." },
    ],
  },
};
