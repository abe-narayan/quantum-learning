import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const whySingleQubitScope: MultipleChoiceProblem = {
  meta: {
    slug: "why-single-qubit-scope",
    title: "How Big Is the State of a Noisy Simulator?",
    course: "simulating-quantum-systems",
    lesson: "quantum-software/simulating-quantum-systems/noise-simulation",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["noise-simulation"],
    prerequisites: ["quantum-software/simulating-quantum-systems/noise-simulation"],
  },
  question: {
    type: "multiple-choice",
    prompt: "A noisy simulator holds the density matrix of $n$ qubits. How many complex numbers is that?",
    options: [
      { id: "a", text: "$4^{n}$" },
      { id: "b", text: "$2^{n}$" },
      { id: "c", text: "$2n$" },
      { id: "d", text: "$4n$" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "That is the size of a state vector. A density matrix is a square table with one row and one column for each basis state.",
      c: "That counts two numbers per qubit, which could only describe qubits with no entanglement and no mixing between them.",
      d: "Four entries describe one qubit. For several qubits the dimensions multiply, so the counts do not simply add.",
    },
    defaultIncorrectFeedback: "A density matrix is square. Find the length of one side for $n$ qubits first.",
  },
  hints: [
    { text: "A noise channel turns a pure state into a mixed one, so the simulator stores a matrix rather than a vector." },
    { text: "The matrix has one row and one column for each basis state of the $n$ qubits." },
    { text: "There are $2^{n}$ basis states. Count the entries of a square matrix with that many rows." },
  ],
  solution: {
    steps: [{ description: "$n$ qubits have $2^{n}$ basis states, so the density matrix is $2^{n}\\times 2^{n}$ and has $4^{n}$ entries." }],
    finalAnswer: "$4^{n}$",
  },
  explanation: {
    correctIdea: "A density matrix on $n$ qubits has $4^{n}$ entries, as many as a state vector on $2n$ qubits.",
    whyCorrect: "The matrix is $2^{n}$ by $2^{n}$. This is why simulating noise exactly reaches only about half as many qubits as an ideal state-vector simulation on the same memory.",
    whyWrong: [
      { optionId: "b", text: "Counts the amplitudes of a pure state, which cannot represent a mixed one." },
      { optionId: "c", text: "Grows linearly in $n$, while the state space grows exponentially." },
      { optionId: "d", text: "Adds one-qubit counts where the dimensions multiply." },
    ],
  },
};
