import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const whyEntanglementIsGeneric: MultipleChoiceProblem = {
  meta: {
    slug: "why-entanglement-is-generic",
    title: "Simple Products Inside a Tensor Product Space",
    course: "mathematical-foundations",
    lesson: "quantum-mechanics/mathematical-foundations/tensor-products-and-composite-systems",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["tensor-products", "entanglement"],
    prerequisites: ["quantum-mechanics/mathematical-foundations/tensor-products-and-composite-systems"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "Which best explains why not every vector in a tensor product space $V\\otimes W$ can be written as a simple product $|v\\rangle\\otimes|w\\rangle$?",
    options: [
      { id: "a", text: "$V\\otimes W$ has more dimensions than a simple product has free parameters" },
      { id: "b", text: "Tensor products are only defined when $V$ and $W$ have equal dimension" },
      { id: "c", text: "Vectors in $V\\otimes W$ must be normalized, and products rarely are" },
      { id: "d", text: "$V\\otimes W$ is not actually a vector space, so it has no basis" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "The tensor product is defined for spaces of any dimensions, not just equal ones. For example, $\\mathbb{C}^2\\otimes\\mathbb{C}^3$ is a perfectly good space of dimension 6.",
      c: "Normalization is a separate condition (relevant to physical states) and has nothing to do with whether a vector factors as a simple product.",
      d: "$V\\otimes W$ is a vector space: it has a basis, supports linear combinations, and everything else from the Vector Spaces lesson.",
    },
    defaultIncorrectFeedback: "Think about counting free parameters: how many are needed to specify a simple product, versus a general vector in $V\\otimes W$?",
  },
  hints: [
    { text: "Try counting. How many numbers do you need to pin down a general vector in $V\\otimes W$?" },
    { text: "Now count how many you need to pin down a simple product: a direction in V, a direction in W, and one overall scale." },
    { text: "Evaluate both counts when $V$ and $W$ each have dimension 2, then again when each has dimension 10, and see which count can no longer keep up." },
  ],
  solution: {
    steps: [
      { description: "A simple tensor is determined by a direction in $V$ and a direction in $W$, plus an overall scale, which is roughly $\\dim(V)+\\dim(W)-1$ parameters." },
      { description: "$V\\otimes W$ has dimension $\\dim(V)\\cdot\\dim(W)$, which grows much faster than $\\dim(V)+\\dim(W)-1$ once both dimensions are at least 2." },
    ],
    finalAnswer: "Simple products form only a small slice of $V\\otimes W$: most vectors there do not factor, and that is what entanglement is.",
  },
  explanation: {
    correctIdea: "A simple product is fixed by about $\\dim V+\\dim W-1$ numbers, while a general vector needs $\\dim V\\cdot\\dim W$, so when both dimensions are at least 2 most vectors cannot be products.",
    whyCorrect: "For two qubits, $2\\cdot2=4$ against $2+2-1=3$ is already a gap, and it widens fast for larger systems.",
    whyWrong: [
      { optionId: "b", text: "Adds a restriction the definition does not have. The lesson's worked example tensors a 2-dimensional space with a 3-dimensional one." },
      { optionId: "c", text: "Brings in a physical condition on states. Normalization is independent of whether a vector factors; scaling a simple product leaves it simple." },
      { optionId: "d", text: "Denies the structure the question is about. $V\\otimes W$ has a basis and supports linear combinations like any other vector space." },
    ],
  },
};
