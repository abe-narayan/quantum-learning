import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const latticeSurgeryTransversalGateFailure: MultipleChoiceProblem = {
  meta: {
    slug: "lattice-surgery-transversal-gate-failure",
    title: "Why No Transversal Gate Between Two Patches?",
    course: "fault-tolerance-frontiers",
    lesson: "apex/fault-tolerance-frontiers/lattice-surgery",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["lattice-surgery", "surface-codes", "fault-tolerance"],
    prerequisites: ["apex/fault-tolerance-frontiers/surface-codes-in-depth", "apex/fault-tolerance-frontiers/lattice-surgery"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "Two separate surface-code patches sit side by side on a 2D chip, each encoding one logical qubit. Why can't a fault-tolerant two-qubit logical gate simply be applied transversally between them (the same physical two-qubit gate, applied to each corresponding pair of physical qubits across the two patches)?",
    options: [
      {
        id: "a",
        text: "Away from the shared boundary, a qubit in one patch is not adjacent to its partner in the other, so most pairs cannot take a two-qubit gate",
      },
      { id: "b", text: "Only the qubits along the touching boundary pair up, and acting on just those pairs is already the transversal gate you want" },
      { id: "c", text: "An index-by-index pairing between the two patches does exist on paper; the obstruction is that executing it runs slower than a lattice-surgery merge" },
      { id: "d", text: "A transversal gate between the patches would spread one physical fault into two errors inside a patch, which is what rules it out" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Gating only the facing pairs does not give the logical gate: transversal means every data qubit acts with a partner of its own. Lattice surgery also works only at the seam, but it measures new stabilizers there, with bridge qubits in the gap, instead of applying that gate.",
      c: "Speed is not the obstruction. A two-qubit gate on a 2D chip can only act between physically adjacent qubits, so a pairing that exists on paper but not on the lattice cannot be run as one layer of gates, and carrying qubits across with chains of SWAPs is no longer a transversal gate.",
      d: "Confining a fault to one qubit per block is what transversality achieves, not what defeats it. The obstruction here is geometric: away from the shared boundary there is no adjacent partner qubit to act on.",
    },
    defaultIncorrectFeedback:
      "Ask what a transversal gate demands of every single data qubit, then look at where on the chip the two patches touch.",
  },
  hints: [
    { text: "A transversal gate needs a partner qubit, for every qubit, in the other code block." },
    { text: "Pick a data qubit in the middle of one patch and find its partner in the other. How far apart are the two on the chip?" },
    { text: "On a 2D chip a two-qubit gate acts only between neighboring qubits. Set that against what a transversal gate demands of every pair." },
  ],
  solution: {
    steps: [
      {
        description:
          "A transversal gate requires every physical qubit of one code block to have a corresponding partner qubit in the other block. For two surface-code patches placed side by side on a chip, only the qubits directly on the touching boundary are physically adjacent; every interior qubit of one patch has no nearby partner in the other patch at all.",
      },
    ],
    finalAnswer:
      "Away from the shared boundary, the two patches' physical qubits are not adjacent, so most qubits in one patch have no adjacent partner in the other to act with.",
  },
  explanation: {
    correctIdea:
      "The lack of physical adjacency between corresponding qubits of two separate 2D patches, not a general impossibility of transversal or two-qubit logical gates, is why lattice surgery, a boundary-only operation, is needed instead.",
    whyWrong: [
      { optionId: "b", text: "Takes gates on the boundary pairs alone for the logical gate. Transversality is a condition on every qubit, not on the ones that happen to be adjacent. Lattice surgery is a different operation: it measures stabilizers across the seam." },
      { optionId: "c", text: "Treats an abstract index pairing as executable as it stands. On a 2D chip a two-qubit gate acts only between neighbors, so a pairing the lattice does not realise cannot be run transversally, however much time it is given." },
      { optionId: "d", text: "Inverts the property. A transversal gate is precisely the kind that does not spread a fault within a block; that is why one would be wanted here if the geometry allowed it." },
    ],
  },
};
