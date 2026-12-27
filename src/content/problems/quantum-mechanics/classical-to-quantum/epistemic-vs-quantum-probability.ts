import type { ConceptualProblem } from "@/lib/problems/types";

export const epistemicVsQuantumProbability: ConceptualProblem = {
  meta: {
    slug: "epistemic-vs-quantum-probability",
    title: "Epistemic vs. Quantum Probability",
    course: "classical-to-quantum",
    lesson: "quantum-mechanics/classical-to-quantum/classical-states-and-observables",
    difficulty: "beginner",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["classical-mechanics", "probability"],
    prerequisites: ["quantum-mechanics/classical-to-quantum/classical-states-and-observables"],
  },
  question: {
    type: "conceptual",
    prompt:
      "In one or two sentences, explain the difference between classical (epistemic) probability and the kind of probability quantum mechanics turns out to need.",
    placeholder: "Explain the difference...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      // Bare "ignorance" and bare "hidden" are both substrings of the quantum
      // group's own phrases ("not due to ignorance", "not reducible to any such
      // hidden fact"), so an answer that only described quantum probability
      // satisfied the classical group too.
      {
        phrases: ["classical ignorance", "epistemic", "ignorance about", "ignorance of a definite", "unknown but definite", "definite but unknown", "lack of knowledge", "don't know", "already has a definite", "incomplete knowledge", "reflects what we know", "what we know about"],
        missingFeedback:
          "Deal with the ordinary case first. Say what a classical probability is a statement about, given that the coin under the cup has already landed.",
      },
      {
        phrases: ["no definite state", "genuinely random", "not due to ignorance", "not reducible", "irreducible", "no hidden fact", "not a hidden fact", "indeterminate", "ontological", "amplitudes that interfere", "intrinsic", "fundamental randomness", "cannot be explained by ignorance", "not just ignorance", "interference"],
        missingFeedback:
          "You have the classical side. Now say what is different about the quantum case, and be explicit about whether there is some settled fact underneath for the probability to be about.",
      },
    ],
    incorrectFeedback:
      "Name both sides: what classical probability always reduces to, and what the quantum case cannot be explained by.",
    partialFeedback: "One side is named. Now say something about the other kind of probability.",
    modelAnswers: [
      "Classical probability is epistemic: the coin already has a definite face up and the probability just measures our ignorance about a fact that is already settled. Quantum probability is not like that, it is not due to ignorance of a hidden fact that is settled independently of how you set up the experiment, as the double-slit interference shows.",
      "Classically it is lack of knowledge about something unknown but definite. Quantum mechanically the randomness is irreducible: no hidden definite path that ignores the other slit can be underneath, so the probability is not reducible to that kind of ignorance.",
    ],
  },
  hints: [
    { text: "Ask what a classical probability is a statement about. If you could see further into the system, would the probability survive?" },
    { text: "Now run that same test on the double-slit case: assume there is a definite fact about which slit the particle took, and compare what that assumption predicts against what the lesson computed." },
    { text: "State the contrast as two claims about what each probability is a statement about, rather than as a claim about how complicated the system is." },
  ],
  solution: {
    steps: [
      { description: "Classical (epistemic) probability always describes ignorance about one definite, if unknown, underlying state." },
      { description: "The double-slit numbers rule out one specific hidden fact, a definite which-slit path for each particle, because the classical sum of path probabilities fails. Quantum probability requires amplitudes that interfere." },
    ],
    finalAnswer: "Epistemic probability = ignorance about a definite fact; quantum probability is not reducible to ignorance about a definite fact that is independent of the setup, such as a definite which-slit path.",
  },
  explanation: {
    correctIdea: "Classical probability is always epistemic; quantum probability cannot be, at least for the which-path facts the double-slit data tests (Bell-type arguments extend this to local hidden variables).",
    whyCorrect: "From Classical to Quantum Probability makes this distinction rigorous with a numerical contradiction.",
    whyWrong: ["Saying quantum probability is 'just more complicated ignorance' misses the point: it is a different kind of probability, not a harder version of the same kind."],
  },
};
