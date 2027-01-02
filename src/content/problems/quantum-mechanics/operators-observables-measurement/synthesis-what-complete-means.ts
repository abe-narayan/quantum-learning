import type { ConceptualProblem } from "@/lib/problems/types";

export const synthesisWhatCompleteMeans: ConceptualProblem = {
  meta: {
    slug: "synthesis-what-complete-means",
    title: "What 'Complete' Means in CSCO",
    course: "operators-observables-measurement",
    lesson: "quantum-mechanics/operators-observables-measurement/operators-observables-measurement-challenge",
    difficulty: "advanced",
    estimatedMinutes: 7,
    problemType: "conceptual",
    tags: ["synthesis", "csco"],
    prerequisites: ["quantum-mechanics/operators-observables-measurement/operators-observables-measurement-challenge"],
  },
  question: {
    type: "conceptual",
    prompt:
      "In your own words, explain what 'complete' means in 'complete set of commuting observables'. Complete with respect to what, specifically?",
    placeholder: "Explain what completeness means for a CSCO...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["uniquely label", "uniquely identify", "distinguishes every basis state", "different set of eigenvalues", "tells you which state", "tells you exactly which state", "pinned down", "unique label", "uniquely specify", "uniquely determine", "pick out each", "no two states have the same", "no two basis states", "no degeneracy", "state apart", "eigenstate apart", "fix the state uniquely", "label every basis state uniquely", "label each basis state uniquely", "label every state uniquely", "unique for each basis", "eigenvalues is unique", "indexes a basis uniquely", "no two states give", "no two basis vectors", "remove every degeneracy", "removes every degeneracy", "removes all degeneracy", "degeneracy is removed", "one dimensional", "label every", "label each", "labels every", "labels each", "tell every", "tells every", "distinguish all", "distinguish every", "identify the state", "identifies the state", "exactly which", "eigenstates apart", "states apart", "unique for each", "unique for every", "state uniquely", "no ties", "pins down one", "know exactly which", "determine one unique", "one unique state", "picks out a one", "different list of eigenvalues", "own list of eigenvalues"],
        missingFeedback:
          "Complete is complete with respect to something. Say what job the set is supposed to finish, in terms of the basis states.",
      },
      {
        phrases: ["joint eigenvalues", "the whole set together", "no two states share the same tuple", "together", "all of them", "every one of them", "all the observables", "all of the observables", "all their values", "all the values", "combined", "same set", "set of operators is enough", "set is enough", "the whole set", "all the operators", "combination of eigenvalues", "alone is degenerate", "their eigenvalues", "all the measurement", "enough operators", "every observable in the set", "whole collection", "every eigenvalue", "tuple of eigenvalues", "single operator may", "eigenvalue of every", "eigenvalue tuple", "all their eigenvalues"],
        missingFeedback:
          "Be precise about who does the labeling: say whether it is one observable or the set acting in concert, and what quantity carries the labeling.",
      },
    ],
    incorrectFeedback: "'Enough observables' or 'covers everything' does not say complete with respect to what. Point at a specific thing that must come out different for every basis state, and say who has to supply it: a single observable, or all of them at once.",
    partialFeedback: "One half is there. The other half is whose property completeness is: check whether any single member of the set can have it on its own, or whether it belongs only to the collection acting at once.",
    modelAnswers: [
      "Complete means complete with respect to labeling the basis: the joint eigenvalues of the whole set together uniquely identify every basis state, so no two states share the same tuple. No single observable in the set has to do that on its own.",
      "It means the set taken together uniquely labels each state. Individually each observable may be degenerate, but the joint eigenvalues distinguish every basis state.",
    ],
  },
  hints: [
    { text: "Go back to the table from the Complete Sets lesson and read down its rows. Each row is one basis state; what is written across it?" },
    { text: "Compare any two rows. What has to be true of them for the set of observables to be doing its job?" },
    { text: "Now check whether any one column, on its own, achieves that. Say what completeness therefore is a property of." },
  ],
  solution: {
    steps: [
      { description: "A set of mutually commuting observables is 'complete' if no two distinct basis states share the same tuple of joint eigenvalues across the whole set." },
      { description: "This is a property of the set as a whole; individual observables in the set can (and often do) have degenerate spectra on their own." },
    ],
    finalAnswer: "Complete means the joint eigenvalues of the whole set, taken together, uniquely label every basis state, even though no single observable in the set needs to do so alone.",
  },
  explanation: {
    correctIdea: "Completeness is the property that resolves all degeneracy when the observables are considered jointly.",
    whyCorrect: "If two different basis states had the same eigenvalue for every observable in the set, measuring all of them couldn't tell the two apart. The set is complete when that never happens, even if each observable alone is degenerate.",
    whyWrong: ["Saying 'complete' means the observables span the whole Hilbert space (a statement about vectors, not eigenvalue tuples) confuses completeness of a basis with completeness of a labeling: related ideas, but not the same claim."],
  },
};
