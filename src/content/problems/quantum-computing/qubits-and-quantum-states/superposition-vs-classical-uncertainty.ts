import type { ConceptualProblem } from "@/lib/problems/types";

export const superpositionVsClassicalUncertainty: ConceptualProblem = {
  meta: {
    slug: "superposition-vs-classical-uncertainty",
    title: "Qubit Versus an Unread Bit",
    course: "qubits-and-quantum-states",
    lesson: "quantum-computing/qubits-and-quantum-states/what-is-a-qubit",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "conceptual",
    tags: ["superposition", "measurement", "conceptual"],
    prerequisites: ["quantum-computing/qubits-and-quantum-states/what-is-a-qubit"],
  },
  question: {
    type: "conceptual",
    prompt:
      "A coin sits under a cup and nobody has lifted it. A qubit has been prepared in an equal superposition of 0 and 1 and nobody has measured it. In your own words, what does the coin have right now that the qubit does not, and when does the qubit get it?",
    placeholder: "A qubit in superposition has...",
  },
  answer: {
    type: "conceptual",
    asWritten: ["before"],
    requiredConceptGroups: [
      // The prompt asks two things: what the coin has that the qubit does not,
      // and when the qubit gets it. Saying it of the coin or of the qubit is
      // one idea, so it is one group. Each phrase says which of the two has
      // it, because "already has a value" alone accepts the swapped answer.
      {
        phrases: ["no definite value", "no fixed value", "no definite state", "not determined", "undetermined", "no predetermined value", "no pre-existing value", "does not have a value", "does not have a definite", "there is no fact", "not any particular value", "nothing to reveal", "nothing hidden", "no hidden", "nothing inside", "nothing decides", "nothing determines", "not secretly anything", "not secretly 0", "nothing is fixed", "both states at once", "genuinely in both states", "qubit doesnt", "qubit does not", "qubit isnt either", "qubit is neither", "qubit hasnt picked", "qubit is still undecided", "qubit still undecided", "coin has a", "coin has one now", "coin have a result", "already chosen", "coin is already", "coin is decided", "coin is secretly", "coin is really", "coin is in a definite", "coin is definitely", "coin possesses", "the coin has heads", "the coin has tails", "the coin has a side", "under the cup theres an answer", "under the cup there is", "classical bit has", "a bit has", "value coin has it", "our ignorance", "actual face", "real result", "already heads", "already tails", "value the qubit only"],
        missingFeedback:
          "The difference between the two is not stated yet. Say what is, or is not, settled for the coin and for the qubit while nobody is looking.",
      },
      {
        phrases: ["until measured", "until it is measured", "until measurement", "until you measure", "when measured", "when its measured", "when you measure", "when you look", "until you look", "when you check", "when someone measures", "until someone measures", "once you measure", "at the moment you measure", "at measurement", "upon measurement", "on measurement", "prior to measurement", "before measurement", "before we measure", "till measurement", "moment of measurement", "in the moment of", "measurement creates", "measurement forces", "measurement produces", "measurement makes", "measurement is what", "created when", "produced when", "born when", "comes into being when", "acquires one when", "becomes 0 or 1 when", "becomes one or the other", "picks one", "pick one", "picks when", "chooses when", "forced to choose", "forces it to choose", "until someone looks", "until the measurement", "until it is observed", "decided when", "at the moment of measurement"],
        missingFeedback:
          "You have described the qubit's condition but not the event that ends it. Name what has to happen, and say what that event does that nothing before it did.",
      },
    ],
    // Every word of this full answer is in a phrase, so the checker reads it
    // as a list of key words.
    symbolicProofs: [["coin is already heads", "qubit is neither"]],
    incorrectFeedback:
      "Randomness in both cases is where they look alike rather than where they differ. Ask a sharper question of each: does the object have a value sitting there waiting to be read, and if so when did it acquire it?",
    partialFeedback:
      "Answer the question directly: does the qubit have a definite, pre-existing value sitting there, at what moment does it acquire one, and how is that unlike the coin under the cup?",
    modelAnswers: [
      "A classical bit is already 0 or 1 and we are just ignorant of which one. A qubit isn't secretly anything - it has no definite value until you measure it, and that is the moment it picks one.",
      "The qubit is in a superposition of both states, not hiding a value we cannot see. Nothing decides the outcome ahead of time; the measurement is what creates it.",
      "With the coin under the cup there really is an answer already and we simply do not know it. With a qubit there is nothing to know yet, no fixed value at all, and the outcome only comes into being when you look.",
      "The coin has a value and the qubit gets it when you look.",
    ],
  },
  hints: [
    { text: "For the classical bit, say what is true of it right now, while you are not looking." },
    { text: "Now try to say the same sentence about the qubit. Which word in it stops being justified?" },
    { text: "If no such sentence can be written, say what the qubit's situation is instead, and at what moment that changes." },
  ],
  solution: {
    steps: [
      {
        description:
          "A classical bit not yet looked at is an epistemic situation: the bit has a definite value (0 or 1), and 'uncertainty' describes your ignorance of which one, not the bit's actual state.",
      },
      {
        description:
          "In standard quantum mechanics, a qubit in superposition has no definite value of the measured quantity until the moment it's measured; this is a statement about the state itself, not about missing information, and the measurement is when a specific outcome is produced.",
      },
    ],
    finalAnswer:
      "Classical uncertainty describes ignorance of an already-fixed value; in standard quantum mechanics a superposition has no fixed value of the measured quantity prior to measurement.",
  },
  explanation: {
    correctIdea:
      "In standard quantum mechanics, superposition is a feature of the qubit's state, not a description of missing information about a value that was already fixed. The qubit does not hold both values either: it has an amplitude for each, and a value appears only when it is measured.",
    whyCorrect:
      "This distinction is why superposition produces interference effects (Quantum States and State Vectors, later in this course) that no classical probability distribution over pre-existing values could reproduce.",
    whyWrong: [
      "Saying 'we just don't know which one it is yet' describes classical ignorance, exactly the situation this question asks you to distinguish superposition from.",
    ],
  },
};
