import type { ConceptualProblem } from "@/lib/problems/types";

export const superdenseVsTeleportationSharedResource: ConceptualProblem = {
  meta: {
    slug: "superdense-vs-teleportation-shared-resource",
    title: "Comparing Teleportation's and Superdense Coding's Resources",
    course: "quantum-gates-and-circuits",
    lesson: "quantum-computing/quantum-gates-and-circuits/superdense-coding",
    difficulty: "advanced",
    estimatedMinutes: 7,
    problemType: "conceptual",
    tags: ["superdense-coding", "quantum-teleportation", "entanglement"],
    prerequisites: [
      "quantum-computing/quantum-gates-and-circuits/superdense-coding",
      "quantum-computing/quantum-gates-and-circuits/quantum-teleportation",
    ],
  },
  question: {
    type: "conceptual",
    prompt:
      "Quantum Teleportation needs two classical bits sent over an ordinary channel, on top of a quantum channel used only for the initial Bell pair. Superdense coding needs one qubit sent over a quantum channel, on top of a quantum channel used only for the initial Bell pair. Compare what kind of 'before you start' resource each protocol shares in advance, and what each one is actually built to transmit later.",
    placeholder: "Both protocols begin the same way, with...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["both pre-share", "both share the same", "the same resource", "identical resource", "same shared resource", "same starting resource", "both start from a bell pair", "both start with", "both begin with", "the shared resource is the same", "already holds half the pair", "half the pair", "one half each", "share a bell pair", "share an entangled pair", "one entangled pair", "both use a bell pair", "bell pair in both", "in both you prepare a bell pair", "each needs an entangled pair", "both need an entangled pair", "start with entanglement", "same resource", "same bell pair", "same pair", "same ebit", "identical ebit", "one ebit", "same entanglement", "same shared entanglement", "bell pair first", "bell pair before", "a bell pair each", "half an entangled pair", "entangled pair beforehand", "share entanglement", "they share entangled pair", "maximally entangled pair", "linked pair", "begins from"],
        missingFeedback:
          "Deal with what is held in advance before you deal with the transmission. Say what each protocol must have in hand before anything is sent, and whether the two answers differ.",
      },
      {
        phrases: ["unknown quantum state", "unknown state", "state it does not know", "state she does not know", "a qubit's state", "moves a quantum state", "transmits a state", "sends a state", "carries a state", "unknown qubit", "arbitrary qubit", "arbitrary quantum state", "quantum information", "quantum info", "transfers a state", "moves a state", "arbitrary state", "carry a qubit", "quantum state", "moves a qubit", "move a qubit", "moving a qubit", "mystery qubit", "message is quantum", "goal is the state", "qubit info"],
        missingFeedback:
          "You have the advance resource. Now say what teleportation is built to move afterwards, and be specific about whether the sender knows what it is.",
      },
      {
        phrases: ["two known classical bits", "known classical bits", "two bits using one qubit", "two classical bits via one qubit", "one qubit carries two bits", "two bits with a single qubit", "two bits over one qubit", "classical bits using one qubit", "classical bits with one qubit", "encodes two classical bits", "encodes two bits", "carries two classical", "bits in one qubit", "bits in 1 qubit", "bits using 1 qubit", "qubit carries 2 bits", "other moves two bits", "other moves 2 bits", "classical info via quantum", "classical information via quantum", "bits she picks",
          "qubit carries two bits", "superdense transmits a 2", "superdense coding is for sending two", "superdense sends two", "superdense moves two", "superdense get two bits", "superdense 2 bit","superdense is for two", "superdense goal is 2", "superdense is classical", "dense coding two bit", "other sends two bits", "other 2 bits", "other two bits", "other two classical", "bits in the other", "bits over a qubit", "classical information with one qubit", "one qubit to move two", "1 qubit to move 2", "move 2 cbits", "vs two bits"],
        missingFeedback:
          "You have teleportation's job. Now say what superdense coding sends instead, counting both what is transmitted and what it is carried on.",
      },
    ],
    incorrectFeedback:
      "Describing the two protocols separately does not compare them. Lay out three items: the resource both hold before anything starts, what teleportation puts on the wire afterwards and over what sort of wire, and the same two facts for superdense coding.",
    partialFeedback:
      "Name the resource both protocols hold before they begin, then contrast what each one puts on the wire once they do.",
    modelAnswers: [
      "Both protocols start with the same shared resource, a Bell pair, with each party already holding half the pair. After that they run in opposite directions: teleportation moves an unknown quantum state using two classical bits, while superdense coding sends two known classical bits using one qubit.",
      "The resource held in advance is identical: both begin with an entangled pair split between them. What they transmit later is a mirror image. Teleportation carries a state Alice does not know; superdense coding gets two bits of information across with a single qubit.",
    ],
  },
  hints: [
    { text: "Both protocols need something set up before either message exists. Name it, and say how it is divided between the two parties." },
    { text: "Now teleportation. Once Alice has measured, what does she put on the wire, how many of them, and is that wire quantum or ordinary?" },
    { text: "Now superdense coding. Same three questions: what goes on the wire, how much of it, and what kind of wire." },
  ],
  solution: {
    steps: [
      { description: "Both protocols share the identical advance resource: one Bell pair, distributed ahead of time, with each party holding one half." },
      { description: "Teleportation then transmits an unknown quantum state, using the pair plus two classical bits sent afterward over an ordinary classical channel." },
      { description: "Superdense coding then transmits two known classical bits, using the pair plus one qubit sent afterwards over a quantum channel. Between the two protocols, the roles of what is quantum and what is classical in that later transmission are swapped." },
    ],
    finalAnswer:
      "Both protocols pre-share a Bell pair; teleportation later sends an unknown quantum state via two classical bits, while superdense coding later sends two known classical bits via one qubit: a mirror-image trade of what moves and over which kind of channel.",
  },
  explanation: {
    correctIdea:
      "The two protocols are built from the same entangled resource but spend it in opposite directions: one moves quantum information using classical bits, the other moves classical information using a qubit.",
    whyCorrect:
      "Both derivations in this course reuse the identical Bell-pair-plus-CNOT-and-H circuit primitives; only the direction of what's transmitted afterward, and over which kind of channel, differs.",
    whyWrong: [
      "Saying the two protocols are 'basically the same' misses the actual point of comparison: they move different kinds of information (quantum vs. classical) using different kinds of channels for the later transmission.",
    ],
  },
};
