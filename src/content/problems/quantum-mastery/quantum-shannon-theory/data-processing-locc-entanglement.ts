import type { ConceptualProblem } from "@/lib/problems/types";

export const dataProcessingLoccEntanglement: ConceptualProblem = {
  meta: {
    slug: "data-processing-locc-entanglement",
    title: "What a Local Operation Can Do to Mutual Information",
    course: "quantum-shannon-theory",
    lesson: "quantum-mastery/quantum-shannon-theory/the-data-processing-inequality",
    difficulty: "master",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["data-processing-inequality", "local-operations", "mutual-information"],
    prerequisites: ["quantum-mastery/quantum-shannon-theory/the-data-processing-inequality"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Alice and Bob share an entangled pair. Bob applies a local operation to his own qubit $B$ alone, with no communication. Using the inequality that governs mutual information under channels, say which way $I(A:B)$ can move and why.",
    placeholder: "Say what kind of object Bob's step is, then which way I(A:B) can move...",
  },
  answer: {
    type: "conceptual",
    // Read as ideas, a formula loses which side of "<=" holds the prime.
    asWritten: ["b"],
    requiredConceptGroups: [
      {
        phrases: ["channel", "cptp", "local operation", "acts on B alone", "acts only on B", "applies to B alone", "proces", "own qubit", "own side", "one side", "on b", "only touches", "cannot add", "cant add", "cannot create", "cant create", "never add", "never create", "only lose", "only lost", "only destroy", "throw away", "his half", "with his half", "whatever bob does", "cannot invent", "cant invent", "bob can do", "only bob", "on bob", "lose information", "destroy correlation", "N(B"],
        missingFeedback:
          "Before you can apply the inequality you have to say what Bob's step is, mathematically. Name the object it is, and be precise about which system it touches.",
      },
      {
        phrases: ["cannot increase", "cant increase", "never increase", "not increase", "no increase", "non-increasing", "cannot go up", "cant go up", "never go up", "not go up", "cannot get bigger", "not get bigger", "cant get bigger", "cannot rise", "cant rise", "never rise", "only decrease", "only lower", "only go down", "only goes down", "only drop", "only get smaller", "down or stay", "down or stays", "decrease or stay", "decreases or stay", "same or decrease", "same or drop", "same or go down", "or keeps it", "smaller or stay", "not be more than", "cannot make them share", "cant make them share", "at best it stays", "at best stays", "forbids any increase", "forbids an increase", "<= I(A:B)", "is at most I(A", "never grows", "cannot grow", "cant grow", "not become bigger", "not become larger", "decreases or is equal", "no new information", "bigger than before", "no more than before", "not be more", "maximum the same"],
        missingFeedback:
          "The inequality has a direction: it fixes which way the shared quantity can move under Bob's step.",
      },
    ],
    incorrectFeedback:
      "Two things have to be on the page. Name what Bob's local step is, in the vocabulary the lesson's $B \\to B'$ arrow uses. Then state which direction the inequality lets the shared quantity move under that step.",
    partialFeedback:
      "A complete answer also gives the Markov-chain shape the inequality needs (A then B then B'), which is what makes the inequality apply to a step touching B alone.",
    modelAnswers: [
      "Bob's local step is a CPTP channel acting on B alone, so A, B, B' is exactly the Markov chain the data-processing inequality wants, and it gives I(A:B') <= I(A:B). The mutual information A shares with Bob can only decrease, never increase.",
      "Treat the local operation as a channel on B only. Data-processing says the mutual information cannot increase under it, and the shared correlation can only decrease.",
    ],
  },
  hints: [
    { text: "Bob's local operation, whatever it physically is, is some CPTP map N acting only on his own qubit: the channel in the lesson's $A \\to B \\to B'$ Markov chain." },
    { text: "The lesson's corollary compares $I(A{:}B')$ with $I(A{:}B)$ when $B' = N(B)$. Recall which of the two is allowed to be larger, and say it in words." },
    { text: "Check the hypothesis too: the corollary needs Bob's step to touch $B$ alone. Say why an operation with no communication meets it." },
  ],
  solution: {
    steps: [
      { description: "Model Bob's local operation as a channel $N$ acting on his qubit $B$ alone, producing $B' = N(B)$: exactly the Markov chain $A \\to B \\to B'$ the lesson's corollary requires." },
      { description: "The corollary $I(A{:}B') \\leq I(A{:}B)$ then applies directly, with equality when the operation is reversible (for example a unitary)." },
      { description: "State the scope: the bound holds because Bob's operation touches $B$ alone. A classical message from Bob to Alice would be a joint step and can raise $I(A:B)$, so the argument does not extend to LOCC." },
    ],
    finalAnswer: "Bob's local step is a channel acting on $B$ alone, so the data-processing inequality gives $I(A{:}B') \\leq I(A{:}B)$: his own operation can only lower the mutual information $A$ shares with him. The bound needs the operation to touch $B$ alone, with no communication.",
  },
  explanation: {
    correctIdea:
      "A local operation on B alone is a channel, so the data-processing inequality for mutual information applies to it directly. Mutual information is not an entanglement measure, and classical communication can raise it, so this does not show that LOCC cannot create entanglement; that needs an entanglement monotone.",
    whyCorrect:
      "Every physically realizable local operation is a CPTP map, the channel class the lesson's monotonicity theorem covers; chaining any number of such steps on B alone, with no communication, still only ever composes non-increasing steps.",
    whyWrong: [
      "Concluding that mutual information cannot rise under LOCC is wrong: if Bob flips a coin and tells Alice the result, they share one bit of correlation they did not have before, with no entanglement.",
    ],
  },
};
