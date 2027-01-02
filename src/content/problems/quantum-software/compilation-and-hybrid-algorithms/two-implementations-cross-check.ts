import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const twoImplementationsCrossCheck: MultipleChoiceProblem = {
  meta: {
    slug: "two-implementations-cross-check",
    title: "Why Two Different Code Paths Agreeing Is Meaningful",
    course: "compilation-and-hybrid-algorithms",
    lesson: "quantum-software/compilation-and-hybrid-algorithms/variational-algorithm-implementation",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["variational-algorithms"],
    prerequisites: ["quantum-software/compilation-and-hybrid-algorithms/variational-algorithm-implementation"],
  },
  question: {
    type: "multiple-choice",
    prompt: "A VQE (variational quantum eigensolver) run as a simulated circuit matches the matrix-based exact ground-state energy. Why does that count as a real correctness check?",
    options: [
      { id: "a", text: "The exact energy comes from the Hamiltonian alone, with no gates, so a simulation bug cannot be in both" },
      { id: "b", text: "Both run through the same simulation routines, so a matching result confirms that those routines are correct" },
      { id: "c", text: "The matrix computation is the reference implementation, so any circuit result that matches it inherits its correctness" },
      { id: "d", text: "VQE converges to the ground-state energy for any correct ansatz, so agreement confirms the ansatz was a good one" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "If both numbers came from the same routines, a bug there could corrupt them identically and they would still match. Agreement between two users of one routine says little about whether that routine is right.",
      c: "Calling one side the reference does not make a match certify the circuit code: a reference that shared the bug would match too. And one matching number covers this energy, not every gate or qubit ordering the circuit code can handle.",
      d: "This assumes what is being tested. A correct ansatz (the trial circuit) is not enough by itself, since VQE reaches the ground energy only if that circuit can produce the ground state and the optimizer finds it. Whether this code computes it correctly is the claim under check.",
    },
    defaultIncorrectFeedback: "Ask what would have to be true for the two results to agree despite a bug. Agreement is evidence only to the extent the two paths could have disagreed.",
  },
  hints: [
    { text: "Ask what a cross-check would prove if both paths shared the buggy code." },
    { text: "A bug in one computation shows up as a disagreement only if the other computation does not share it." },
    { text: "Ask what goes into the exact ground energy: does computing it apply any gate, or build any state vector?" },
  ],
  solution: {
    steps: [{ description: "The exact ground energy is the lowest eigenvalue of the Hamiltonian matrix, computed with no gate and no state vector. The circuit result comes from building an instruction list, applying its gates to a state vector and reading off the energy. A bug in the simulation code cannot sit on both sides, so agreement is real evidence. The same could not be said of a comparison between two circuits run through the same gate routines." }],
    finalAnswer: "Because the exact energy is computed from the Hamiltonian alone: a bug in the circuit simulation cannot also be hiding in the number it is checked against.",
  },
  explanation: {
    correctIdea: "A cross-check is worth as much as the independence of the things being crossed. Shared code means a shared bug passes unnoticed.",
    whyCorrect: "The value of the cross-check is that the exact energy uses no simulation code. One number comes from building a circuit and applying its gates to a state vector; the other comes from the eigenvalues of the Hamiltonian matrix. A simulation bug would have to reproduce the true eigenvalue by accident to survive.",
    whyWrong: [
      { optionId: "b", text: "Would make the check vacuous. A shared layer is where a common bug would hide." },
      { optionId: "c", text: "Claims too much. One matching energy checks that energy, not the whole circuit layer." },
      { optionId: "d", text: "Assumes the conclusion. Correct convergence is the thing under test." },
    ],
  },
};
