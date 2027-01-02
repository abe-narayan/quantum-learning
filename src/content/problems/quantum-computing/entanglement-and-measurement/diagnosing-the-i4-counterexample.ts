import type { ConceptualProblem } from "@/lib/problems/types";

export const diagnosingTheI4Counterexample: ConceptualProblem = {
  meta: {
    slug: "diagnosing-the-i4-counterexample",
    title: "Diagnosing the I/4 Counterexample",
    course: "entanglement-and-measurement",
    lesson: "quantum-computing/entanglement-and-measurement/entanglement-entropy-for-pure-states",
    difficulty: "advanced",
    estimatedMinutes: 7,
    problemType: "conceptual",
    tags: ["entanglement-entropy", "scope", "conceptual"],
    prerequisites: ["quantum-computing/entanglement-and-measurement/entanglement-entropy-for-pure-states"],
  },
  question: {
    type: "conceptual",
    prompt:
      "$\\rho_{AB}=I/4$ is a product of two independent maximally mixed qubits (zero entanglement), yet its reduced state has entropy 1 bit, the same as a Bell state. Explain precisely what step of the pure-state proof from Why Entangled Subsystems Are Mixed fails to apply here.",
    placeholder: "Think about what the proof assumed about the global state...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["pure state", "purity", "was pure", "is pure", "be pure", "not pure", "isn't pure", "pure global", "mixed global", "globally mixed", "global state", "no state vector", "not a state vector", "genuinely mixed", "mixed, not pure", "is mixed", "mixed state", "mixture", "no ket", "a single ket", "not a pure", "purtiy", "definite state", "definite quantum state", "no such psi", "rank four", "rank 4","b 01 c 10 d 11", "a b c d", "four numbers", "writing the state vector", "a state vector for"],
        missingFeedback:
          "Name the property of the joint state the proof leans on, and say whether this counterexample has it.",
      },
      {
        phrases: ["assum", "requir", "presuppos", "relied on", "relies on", "rely on", "depends on", "depended on", "starts from", "started from", "no amplitudes", "only works", "only applies", "only valid", "only holds", "first line", "first step", "cannot be written", "can't be written", "cannot write", "can't write", "does not exist", "doesn't exist", "do not exist", "don't exist", "started by", "starts by", "starts with", "started with", "needs one", "cant do that", "cannot do that", "only when", "only if", "first step doesnt work", "only for", "only ever proved for", "proof needed", "supposes", "hypothesis", "premise", "begins by", "cant even write", "never starts", "step cant be done", "admits none", "cant write it"],
        missingFeedback:
          "The kind of object this counterexample is has been named. Now connect it to the derivation: what did that argument take for granted at its very first line?",
      },
    ],
    // Matched as written: as phrases these are also found in "the proof was for
    // mixed states and I/4 is pure", which is the claim reversed.
    symbolicProofs: [["mixed", "proof was for a pure"], ["mixed", "proof is for a pure"], ["mixed", "proof used a pure"]],
    incorrectFeedback: "Ask what kind of object the earlier proof wrote down in its first line, and whether $\\rho_{AB}=I/4$ can be written as one.",
    partialFeedback: "Name the kind of state the proof's first line writes down, then say why I/4 cannot be put in that form.",
    modelAnswers: [
      "The proof starts from a pure global state written with four amplitudes a, b, c, d. I/4 is mixed, not pure, so there are no amplitudes to plug in and the derivation never gets going.",
      "It assumed the joint state was pure. This one has no state vector at all, so the very first line of that proof, the one that relies on writing down amplitudes, does not apply here.",
    ],
  },
  hints: [
    { text: "What form did the earlier proof write the two-qubit state in, on its very first line?" },
    { text: "Can $\\rho = I/4$ be written in that form? What would have to exist for that to work?" },
    { text: "Trace where the quantities p, q, z came from in that proof. What inputs do they need?" },
  ],
  solution: {
    steps: [
      { description: "The earlier proof's entire derivation started from a pure global state $a|00\\rangle +b|01\\rangle +c|10\\rangle +d|11\\rangle$." },
      { description: "I/4 has no such representation. It is mixed, with no state vector at all." },
      { description: "Every subsequent step of that proof (computing p, q, z, and the final identity) is undefined without those four amplitudes to work from." },
    ],
    finalAnswer: "The proof assumed a pure global state with four amplitudes a,b,c,d; I/4 has no such amplitudes to plug in, so the proof simply doesn't apply.",
  },
  explanation: {
    correctIdea: "The purity identity's derivation is amplitude-based and requires a pure global state from its very first line.",
    whyCorrect: "I/4 fails this precondition entirely, which is why applying the entropy-as-entanglement idea to it gives a wrong answer.",
    whyWrong: ["Saying 'the eigenvalues are wrong' misses the deeper point: the proof's setup itself doesn't apply, not just its numeric conclusion."],
  },
};
