import { StateVector } from "@/lib/quantum/state";
import { pureStateDensityMatrix } from "@/lib/quantum/densityMatrix";
import { reducedDensityMatrixQubit1 } from "@/lib/quantum/partialTrace";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const state = StateVector.basis(2, 1); // |01>
const rho = pureStateDensityMatrix(state);
const reducedB = reducedDensityMatrixQubit1(rho);
if (reducedB.get(1, 1).re < 0.99) {
  throw new Error("zeroOneProductReducedState: expected qubit 1's reduced state to be |1><1|.");
}

export const zeroOneProductReducedState: MultipleChoiceProblem = {
  meta: {
    slug: "zero-one-product-reduced-state",
    title: "Reduced State of |01⟩'s Qubit 1",
    course: "entanglement-and-measurement",
    lesson: "quantum-computing/entanglement-and-measurement/partial-trace-and-reduced-states",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["partial-trace", "reduced-state"],
    prerequisites: ["quantum-computing/entanglement-and-measurement/partial-trace-and-reduced-states"],
  },
  question: {
    type: "multiple-choice",
    prompt: "For the product state $|01\\rangle$, what is $\\text{Tr}_A(\\rho)$, the reduced state of qubit 1? Here $\\rho=|01\\rangle\\langle01|$, qubits are numbered from the left starting at 0, and $A$ is qubit 0.",
    options: [
      { id: "a", text: "$|1\\rangle\\langle1|$" },
      { id: "b", text: "$|0\\rangle\\langle0|$" },
      { id: "c", text: "$I/2$" },
      { id: "d", text: "$|+\\rangle\\langle+|$" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "That is the state of qubit 0, which $\\text{Tr}_A$ removes. What is left has to describe the qubit that was not traced out.",
      c: "For a pure global state, a maximally mixed $I/2$ reduced state arises only from entanglement with the traced-out partner. $|01\\rangle$ is a product state, so both reduced states stay pure.",
      d: "Nothing in $|01\\rangle$ involves the X basis; both qubits sit in computational-basis eigenstates.",
    },
    defaultIncorrectFeedback: "$|01\\rangle$ is a product state, so its reduced states are the individual factors, unchanged.",
  },
  hints: [
    { text: "Write $|01\\rangle$ as a tensor product with one state for each qubit." },
    { text: "For a product $\\rho=\\rho_A\\otimes\\rho_B$, tracing out $A$ gives $\\text{Tr}(\\rho_A)\\,\\rho_B$, and $\\text{Tr}(\\rho_A)=1$." },
    { text: "So pick out the factor that belongs to the qubit you keep, and write it as $|\\phi\\rangle\\langle\\phi|$." },
  ],
  solution: {
    steps: [
      { description: "$|01\\rangle=|0\\rangle\\otimes|1\\rangle$, a product state with qubit 1 in state $|1\\rangle$." },
      { description: "Tracing out qubit 0 from a product state returns qubit 1's factor unchanged: $\\text{Tr}_A(\\rho)=|1\\rangle\\langle1|$." },
    ],
    finalAnswer: "$\\text{Tr}_A(\\rho)=|1\\rangle\\langle1|$",
  },
  explanation: {
    correctIdea: "A product state's reduced states are simply its individual factors, unchanged by the partial trace.",
    whyCorrect: "The two qubits are not correlated at all, so qubit 1 on its own is in a definite state, whatever is done with qubit 0.",
    whyWrong: [
      { optionId: "b", text: "Reports qubit 0's factor. In $|01\\rangle$, qubit 0 is $|0\\rangle$ and qubit 1 is $|1\\rangle$." },
      { optionId: "c", text: "A maximally mixed reduced state only arises when the traced-out partner was entangled, and $|01\\rangle$ is a product." },
      { optionId: "d", text: "Brings in the X basis, which nothing in $|01\\rangle$ involves. Both qubits sit in computational-basis states." },
    ],
  },
};
