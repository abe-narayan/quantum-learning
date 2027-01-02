import type { ConceptualProblem } from "@/lib/problems/types";

export const whyConcurrenceNeedsStatevector: ConceptualProblem = {
  meta: {
    slug: "why-concurrence-needs-statevector",
    title: "Concurrence of a Mixed Two-Qubit State",
    course: "entanglement-and-measurement",
    lesson: "quantum-computing/entanglement-and-measurement/capstone-analyzing-quantum-correlations",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["concurrence", "scope", "conceptual"],
    prerequisites: ["quantum-computing/entanglement-and-measurement/capstone-analyzing-quantum-correlations"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Explain why the concurrence formula $C = 2|ad-bc|$ can be applied to a pure two-qubit state but not to a general mixed density matrix, and why refusing a mixed input is better than accepting it.",
    placeholder: "Think about what the formula reads from its input, and whether a mixed state can supply it...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["amplitudes", "a,b,c,d", "pure-state formula", "pure state formula", "determinant", "state vector", "four numbers", "four coefficients", "four coef", "4 coefficients", "no amplitudes", "no a b c d"],
        missingFeedback:
          "The answer should say why, not only that. Name the formula and the objects it is written in terms of (the four amplitudes of a pure state).",
      },
      {
        phrases: ["wrong answer", "not defined", "undefined", "meaningless", "plausible", "nonsense", "no meaning", "misleading", "does not measure", "doesn't measure", "silently", "doesnt measure", "not measure", "not the entanglement", "wrong number", "wrong value", "wrong result", "incorrect value", "incorrect number", "incorrect result", "false result", "garbage", "mislead", "made up", "means nothing", "mean nothing", "without meaning", "junk", "fake answer", "fake number", "would be wrong", "not an entanglement measure", "make something up", "bogus"],
        missingFeedback:
          "The formula's scope is named. Now say what would go astray if it were applied to a density matrix of a mixed state anyway.",
      },
    ],
    incorrectFeedback: "Ask what the formula reads off from its input, and whether every density matrix can supply that.",
    partialFeedback: "Add the consequence: say what happens to the output if the formula is used outside the states it was derived for.",
    modelAnswers: [
      "The formula 2|ad - bc| is written in terms of the four amplitudes of a pure state. A mixed state has no state vector and so no a, b, c, d to read, and forcing a number out of it would give an answer that looks plausible and means nothing.",
      "C = 2|ad-bc| is a pure-state formula built from a, b, c, d. A general density matrix has no such amplitudes, so on a mixed state the result would be meaningless; a formula that declines a mixed input cannot produce a confident wrong number.",
    ],
  },
  hints: [
    { text: "Look at the formula. What ingredients does it read directly from its input?" },
    { text: "Does a general density matrix contain those ingredients? Consider what information is lost when a state is not pure." },
    { text: "If the formula were applied to a mixed state anyway, what kind of number would come out, and would anything flag that it was wrong?" },
  ],
  solution: {
    steps: [
      { description: "The concurrence formula $C = 2|ad-bc|$ is defined directly in terms of a pure state's four amplitudes." },
      { description: "A mixed density matrix has no state vector and hence no a,b,c,d to plug into that formula at all." },
      { description: "Applying the formula to a mixed state anyway would give a plausible-looking number that does not measure entanglement, so the formula must be restricted to pure states." },
    ],
    finalAnswer: "The formula is defined in terms of pure-state amplitudes, which a mixed state does not have, so applying it to a mixed state would give a meaningless number.",
  },
  explanation: {
    correctIdea: "The formula's scope is part of its meaning: it is a statement about a pure state's amplitudes, not about density matrices in general.",
    whyCorrect: "The same restriction applies to entanglement entropy: reduced entropy measures entanglement only when the global state is pure.",
    whyWrong: ["Saying it's 'just a convention with no deeper reason' misses that the restriction encodes a real mathematical limit: a mixed state has no amplitudes to read."],
  },
};
