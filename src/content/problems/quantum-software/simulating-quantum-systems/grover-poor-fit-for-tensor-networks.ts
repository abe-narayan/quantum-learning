import type { ConceptualProblem } from "@/lib/problems/types";

export const groverPoorFitForTensorNetworks: ConceptualProblem = {
  meta: {
    slug: "grover-poor-fit-for-tensor-networks",
    title: "How Entangled Is a Grover Search State?",
    course: "simulating-quantum-systems",
    lesson: "quantum-software/simulating-quantum-systems/tensor-network-methods",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["tensor-networks", "conceptual"],
    prerequisites: ["quantum-software/simulating-quantum-systems/tensor-network-methods"],
  },
  question: {
    type: "conceptual",
    prompt: "With one marked item, every state between Grover iterations lies in the span of two product states: the uniform superposition and the marked basis state. What does that imply for the bond dimension a tensor network needs across any cut? Then say when a tensor-network simulation of Grover's algorithm would become expensive.",
    placeholder: "A superposition of two product states has Schmidt rank at most..., so with one marked item the bond dimension is...; with many marked items...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "bond dimension of 2", "bond dimension 2", "bond dimension is 2", "bond dim 2", "bond is 2",
          "its 2", "rank of 2", "rank 2", "rank is 2", "at most 2", "at most two",
          "size 2", "size two", "bond of 2", "bond of two", "bond dimension two", "bond dimension of two",
          "dimension of two", "chi 2", "d=2", "two is enough", "only need two",
          "needs to be 2", "need a bond of 2",
        ],
        missingFeedback:
          "A sum of two product states has a small Schmidt rank across every cut. State that rank, and what it means for the bond dimension of a tensor network holding the single-target Grover state.",
      },
      {
        phrases: [
          "many marked", "multiple marked", "several marked", "multi-target", "more marked",
          "scattered marked", "lots of marked", "lot of marked", "many scattered", "many items",
          "many targets", "many solutions", "set of targets", "large set",
          "number of marked items is large",
          "many different", "many things", "lots of different", "lots of random", "lot of random",
          "many random", "random marked", "random targets", "marked set is big", "large unstructured",
          "large and unstructured", "many uncorrelated", "many unrelated", "loads of marked", "huge number",
          "multi solution", "number of solutions is large",
          "huge and random", "tons of",
          "scattered solutions", "unstructured targets",
        ],
        missingFeedback:
          "The one-marked-item case is cheap, so the expense has to come from somewhere else. Say which change to the problem makes the marked-set state entangled, and what that does to the bond dimension.",
      },
    ],
    incorrectFeedback: "Two parts. First, count the Schmidt rank of a state that is a superposition of two product states, and say what bond dimension that allows. Second, say what changes when the marked set has many scattered elements instead of one, and what that does to the rank across a middle cut.",
    partialFeedback: "One half is in place. The answer also needs the other half: the single-target case is cheap, and the cost returns only when the marked set is large and unstructured.",
    modelAnswers: [
      "A superposition of two product states has Schmidt rank at most 2 across any cut, so a tensor network with bond dimension 2 holds the single-target Grover state exactly and cheaply. The cost returns with many scattered marked items: the marked-set state is a sum of many unrelated product states, its Schmidt rank grows toward 2^(n/2), and the bond dimension grows toward exponential.",
      "With one marked item the state stays in the span of the uniform state and one basis state, both product states, so the rank is at most 2 and the bond dimension is 2: efficient. With multiple marked items spread over the register the rank across a cut grows with the number of marked items, up to the exponential limit, and the saving disappears.",
    ],
  },
  hints: [
    { text: "The uniform superposition is a product state, and so is a single computational-basis state." },
    { text: "A sum of two product states has a small, fixed Schmidt rank across any cut. What bond dimension does that allow?" },
    { text: "Now suppose the set of items to find is large and unstructured. Its state is a sum of that many product states, and the Schmidt rank it needs across a cut grows with the set, toward exponential." },
  ],
  solution: {
    steps: [
      { description: "With one marked item, every Grover iterate lies in $\\mathrm{span}\\{|s\\rangle, |w\\rangle\\}$, where $|s\\rangle$ is the uniform superposition (a product state) and $|w\\rangle$ is the marked computational-basis state (also a product state)." },
      { description: "A superposition of two product states has Schmidt rank at most 2 across any bipartition, so a matrix product state with bond dimension 2 represents every iterate exactly. Single-target Grover is cheap in memory for a tensor network, although the number of iterations to step through still grows as $2^{n/2}$." },
      { description: "With M marked items scattered over the register, the marked-set state is a sum of M product states with no shared structure. Its Schmidt rank across a middle cut grows with M, up to $2^{n/2}$, so the bond dimension grows back toward exponential and the saving is lost." },
    ],
    finalAnswer: "With one marked item the state lies in the span of two product states, so the bond dimension is at most 2 and a tensor network needs very little memory. The cost returns with many scattered marked items, where the Schmidt rank grows toward $2^{n/2}$.",
  },
  explanation: {
    correctIdea: "Bond dimension tracks Schmidt rank across a cut, and Grover with a single marked item never leaves a two-dimensional family of product-state superpositions.",
    whyCorrect: "Each iterate is a combination of the uniform state and the marked basis state, both unentangled, so the rank across any cut is at most 2. Adding many unstructured marked items adds that many independent product-state terms and lets the rank grow with them, which is where a tensor network stops saving anything.",
    whyWrong: ["Assuming Grover's algorithm always builds near-maximal entanglement overlooks that, for a single marked item, its states stay in a two-dimensional span of product-state superpositions."],
  },
};
