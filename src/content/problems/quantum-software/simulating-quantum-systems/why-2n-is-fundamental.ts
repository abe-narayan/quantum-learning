import type { ConceptualProblem } from "@/lib/problems/types";

export const why2nIsFundamental: ConceptualProblem = {
  meta: {
    slug: "why-2n-is-fundamental",
    title: "Why 2ⁿ Growth Is Physics, Not an Implementation Choice",
    course: "simulating-quantum-systems",
    lesson: "quantum-software/simulating-quantum-systems/computational-cost-and-scaling",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["computational-cost", "conceptual"],
    prerequisites: ["quantum-software/simulating-quantum-systems/computational-cost-and-scaling"],
  },
  question: {
    type: "conceptual",
    prompt: "Using the tensor-product dimension-counting idea from Mathematical Foundations, explain why specifying a general n-qubit state takes 2ⁿ complex amplitudes (2ⁿ⁺¹−2 real parameters once normalization and global phase are removed), a fact about quantum mechanics itself rather than about any implementation.",
    placeholder: "Each additional qubit doubles the dimension of the state space because...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "tensor product", "combined system", "combine", "combining", "adding a qubit", "each qubit",
          "every qubit", "extra qubit", "product of the spaces", "basis states", "does not depend on how",
          "doesnt depend on how", "add a qubit", "tensored", "product basis", "putting qubits together", "composite system",
        ],
        missingFeedback:
          "Say how quantum mechanics builds the state space when one more qubit joins the others.",
      },
      {
        phrases: [
          "doubles", "dimensions multiply", "2 times 2", "2 to the n", "independent", "any correct",
          "any exact", "every exact", "any simulator", "not the code", "no clever program",
          "not an artifact", "any amplitude", "twice as many", "dims multiply", "multiplies dimensions so",
          "multiplies their dimensions", "dimensions are multiplying",
          "dimension is multiplied", "multiplying the sizes", "2x2x",
          
        ],
        missingFeedback:
          "Say what that operation does to the number of amplitudes.",
      },
    ],
    incorrectFeedback: "Argue from the mathematics of how quantum systems join together, not from any simulator's source code. Say what operation builds the state space of n qubits out of n single-qubit spaces, what that operation does to dimension, and then draw the conclusion that matters here: whether a different implementation could ever dodge the count.",
    partialFeedback: "The answer should also be explicit that this rules out any implementation choice avoiding the 2ⁿ count, not just one particular simulator.",
    modelAnswers: [
      "Combining systems is a tensor product, and tensor product dimensions multiply, so each extra qubit doubles the dimension of the combined system and you reach 2^n. That is a fact about the structure of quantum mechanics itself, not an artifact of how a simulator stores things, so any correct representation needs that many independent numbers.",
      "The state space of the whole is the product of the spaces of the parts, so dimensions multiply and you get 2^n. Those are independent degrees of freedom, and any correct exact representation has to carry all of them.",
    ],
  },
  hints: [
    { text: "Combining two quantum systems uses the tensor product of their individual state spaces (Mathematical Foundations)." },
    { text: "One qubit has a 2-dimensional space. Multiply n of those together and read off the dimension." },
    { text: "Ask whether that count is a fact about one simulator or a fact about quantum mechanics, and what follows for every other implementation." },
  ],
  solution: {
    steps: [
      { description: "A single qubit has a 2-dimensional complex state space; combining n qubits uses the tensor product of n such spaces (Mathematical Foundations)." },
      { description: "Tensor product dimensions multiply: $2\\times2\\times\\cdots\\times2$ ($n$ times) $= 2^{n}$, the dimension of the combined system's state space." },
      { description: "Since this dimension count follows from how quantum mechanics combines systems, not from any software choice, any correct exact representation of a generic $n$-qubit state needs at least this many independent numbers. The $2^{n}$ cost is intrinsic, not an artifact of any particular StateVector implementation." },
    ],
    finalAnswer: "$n$ qubits combine by tensor product, so the dimensions multiply and reach $2^n$. That is a fact about quantum mechanics' own structure, so any correct exact representation, in any language, requires storing that many independent numbers.",
  },
  explanation: {
    correctIdea: "Combining systems multiplies dimensions, so $n$ qubits need $2^{n}$ amplitudes for a general state.",
    whyCorrect: "Each qubit brings a two-dimensional space. The count follows from the tensor product itself rather than from any storage decision, which is why no exact representation of a generic $n$-qubit state can be smaller.",
    whyWrong: ["Suggesting a cleverer implementation could avoid the $2^{n}$ cost for a generic state misunderstands that this is a lower bound from quantum mechanics itself, not a coding limitation. States that are not generic can be smaller: the Tensor Network Methods lesson covers those with limited entanglement, and stabilizer states, however entangled, are another such family."],
  },
};
