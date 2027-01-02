import type { ConceptualProblem } from "@/lib/problems/types";

export const decoherenceVsCollapse: ConceptualProblem = {
  meta: {
    slug: "decoherence-vs-collapse",
    title: "Decoherence Is Not Wavefunction Collapse",
    course: "advanced-quantum-mechanics",
    lesson: "quantum-mechanics/advanced-quantum-mechanics/decoherence-and-the-quantum-to-classical-transition",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["decoherence", "conceptual"],
    prerequisites: ["quantum-mechanics/advanced-quantum-mechanics/decoherence-and-the-quantum-to-classical-transition"],
  },
  question: {
    type: "conceptual",
    prompt: "Explain precisely why the fully-decohered state (diagonal, 50/50) is not the same physical claim as 'a measurement occurred and gave a definite outcome.'",
    placeholder: "Say what kind of state the diagonal matrix is, then what a measurement outcome asserts on top of that.",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["mixture", "probabilistic", "both possibilities", "odds over", "unresolved", "statistical mixture", "weighted list", "classical probabilities", "not yet decided", "still both open", "gives probabilities", "only probabilities", "just probabilities", "lists probabilities", "mixed state", "mixture of", "probabilities", "possibilities", "possibilites", "still possible", "chances", "odds", "ensemble", "both outcomes", "interference but", "either one", "either result", "prefers neither", "could be either", "both cases", "ignorance about", "gives odds", "remains a superposition", "both options", "both alternatives", "improper mixture", "weight one half", "50% to each"],
        missingFeedback:
          "Say what kind of object the decohered state actually is. Its diagonal entries are odds, so what is the state a description of?",
      },
      {
        phrases: ["single outcome", "one specific result", "not yet realized", "one realized", "realized result", "actually happened", "has occurred", "one branch has occurred", "a fact of the matter", "definite result", "definite outcome has", "does not say which", "does not pick", "one specific outcome", "one outcome", "one result", "single result", "has happened", "not pick", "doesnt pick", "doesnt say which", "not say which", "selected", "says up or down", "up or down happened", "one is real", "means one of them", "one of them being", "which one happened", "which one you got", "not a result", "actual result", "which one is actual", "not which one", "one particular value", "never selects one", "see only one", "names one", "is realized", "is realised", "already happened", "singles out", "picks an outcome", "what did happen", "actualised", "actualized", "actual answer"],
        missingFeedback:
          "The mixture describes odds. The other claim asserts something on top of that, and a list of odds never amounts to it.",
      },
    ],
    incorrectFeedback: "The off-diagonal decay is the setup rather than the answer. The question is about two statements: read the diagonal matrix as a claim about what is true of the system, then read 'a measurement happened' as a claim, and say which one is silent about something the other settles.",
    partialFeedback: "A complete answer covers both sides: what the decohered state describes, and what the claim 'a measurement happened' asserts that it does not, namely which particular thing has actually happened as opposed to a list of what might have.",
    modelAnswers: [
      "The decohered density matrix is a statistical mixture: it gives the odds over two possibilities that are still both open, not the claim that either has happened. A measurement outcome is a single realized result, one specific fact of the matter. Decoherence produces the first and says nothing about the second.",
      "A diagonal 50/50 state is a probabilistic description of unresolved possibilities. It is not the assertion that one branch has occurred and given a definite outcome. Those are different claims.",
    ],
  },
  hints: [
    { text: "Read diag(0.5, 0.5) aloud as an English sentence about the system. What does it commit you to, and what does it leave unsaid?" },
    { text: "Now read 'the apparatus registered a result' aloud as an English sentence. What does that commit you to?" },
    { text: "Put the two sentences side by side. Ask whether the first, if true, tells you what the apparatus showed, and if it does not, what would have to be added to it." },
  ],
  solution: {
    steps: [
      { description: "The fully-decohered diagonal state diag(0.5,0.5) is a probabilistic mixture: it assigns 50% to each of $|0\\rangle$ and $|1\\rangle$ and does not specify which, if either, has occurred. The matrix alone does not license reading it as 'the system is in one of them and we do not know which': the system is entangled with its environment, and the two together are still in a superposition of both branches. A reduced state of this kind is called an improper mixture." },
      { description: "An actual measurement outcome is a single, definite, realized result: the measurement apparatus shows '0' or shows '1', not 'both, with some probability.'" },
      { description: "Decoherence's Kraus-channel math produces exactly the mixture description, which is this lesson's numerical result. It does not, by itself, contain any mechanism that selects or realizes one specific outcome." },
    ],
    finalAnswer: "A probabilistic mixture describes odds over unresolved possibilities; a measurement outcome is one realized, definite result. Decoherence produces the former, not the latter.",
  },
  explanation: {
    correctIdea: "A diagonal density matrix is a statistical mixture: it gives the odds of each outcome. A measurement result says that one of them actually happened, and decoherence supplies no such step.",
    whyCorrect: "Decoherence kills the off-diagonal terms, and that is all it does. A diagonal density matrix is still a statement about odds, so nothing in it says which of the two possibilities is the one that happened.",
    whyWrong: ["Claiming decoherence 'causes' a specific outcome to occur smuggles in an additional assumption (some collapse mechanism) that the Kraus-channel math itself does not contain."],
  },
};
