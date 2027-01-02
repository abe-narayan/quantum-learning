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
        phrases: ["classical ignorance", "epistemic", "ignorance about", "ignorance of a definite", "unknown but definite", "definite but unknown", "lack of knowledge", "don't know", "already has a definite", "incomplete knowledge", "reflects what we know", "what we know about", "not knowing", "already decided", "is already", "already heads", "we dont know", "lack of information", "hidden from us", "value exists", "about our knowledge", "missing information", "miss information", "there is a fact", "ignorance versus", "ignorance cannot", "i dont know", "answer exists", "has already", "has definite", "actual facts", "definite configurations", "sum rule", "probabilities of alternatives just add", "not knowing stuff", "ignorance probabilities"],
        missingFeedback:
          "Deal with the ordinary case first. Say what a classical probability is a statement about, given that the coin under the cup has already landed.",
      },
      {
        phrases: ["no definite state", "genuinely random", "not due to ignorance", "not reducible", "irreducible", "no hidden fact", "not a hidden fact", "indeterminate", "ontological", "amplitudes that interfere", "intrinsic", "fundamental randomness", "cannot be explained by ignorance", "not just ignorance", "interference", "real randomness", "truly random", "is fundamental", "built into nature", "no definite answer", "not set", "isnt either", "not either", "interfere", "add as amplitudes", "can cancel", "there isnt one", "no answer yet", "no underlying", "interfering amplitudes", "property of nature", "full information", "complete knowledge", "born rule on amplitudes", "randomness is intrinsic", "no answer", "no fact", "no fixed answer", "complex amplitudes", "amplitudes that can", "even if you know everything", "law of total probability", "not yet any value", "known completely", "no such underlying", "inherently random"],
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
    { text: "Now run that same test on the double slit: suppose each particle went through one definite slit and was unaffected by whether the other was open. The two one-slit probabilities would then add. The next lesson, From Classical to Quantum Probability, shows that they do not." },
    { text: "State the contrast as two claims about what each probability is a statement about, rather than as a claim about how complicated the system is." },
  ],
  solution: {
    steps: [
      { description: "Classical (epistemic) probability always describes ignorance about one definite, if unknown, underlying state." },
      { description: "Suppose each particle goes through one definite slit and behaves the same there whether or not the other slit is open. Then the one-slit probabilities would add. The double-slit data show that they do not, so that picture is ruled out. Quantum probability comes from amplitudes that interfere." },
    ],
    finalAnswer: "Epistemic probability is ignorance about a definite fact. Quantum probability comes from amplitudes that interfere, so it cannot be ignorance about which slit each particle used while the other slit has no effect on that particle.",
  },
  explanation: {
    correctIdea: "Classical probability is ignorance about a definite fact. The double slit shows that quantum probability is not just ignorance about which slit: a definite-slit account survives only if both slits affect the particle, as in Bohmian mechanics, where a guiding wave passes through both. Bell-type experiments go further and rule out local hidden variables.",
    whyCorrect: "From Classical to Quantum Probability makes this distinction rigorous with a numerical contradiction.",
    whyWrong: ["Saying quantum probability is 'just more complicated ignorance' misses the point: it is a different kind of probability, not a harder version of the same kind."],
  },
};
