import type { ConceptualProblem } from "@/lib/problems/types";

export const basisDependenceOfInterference: ConceptualProblem = {
  meta: {
    slug: "basis-dependence-of-interference",
    title: "A Relative Phase Seen in One Basis and Not Another",
    course: "classical-to-quantum",
    lesson: "quantum-mechanics/classical-to-quantum/superposition-interference-and-phase",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["interference", "superposition"],
    prerequisites: ["quantum-mechanics/classical-to-quantum/superposition-interference-and-phase"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Explain why a relative phase between two amplitudes is invisible when measuring in the basis $\\{|a\\rangle,|b\\rangle\\}$ in which the state is written, but visible when measuring in a basis that mixes $|a\\rangle$ and $|b\\rangle$.",
    placeholder: "Explain the basis-dependence...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["natural basis", "|c_a|^2", "doesn't depend on phase", "does not depend on phase", "phase cancels", "phase drops out", "modulus kills the phase", "squared modulus removes", "only the magnitudes", "magnitudes alone", "phase disappears", "single term", "one term", "squared magnitude of one coefficient", "only the size", "only sees magnitudes", "sees only magnitudes", "one amplitude", "loses its phase", "phase disapear", "phase disappear", "|cb|^2", "|c_b|^2", "square each", "squaring each", "each term alone", "kills phase", "phase gone", "only c_a", "angle between them vanishes", "diagonal probabilities", "commute with the relative phase", "invisible to populations", "carry no relative phase", "own basis has no", "size of each", "how big each", "one complex number", "one amplitude so", "drops out of", "modulus squared"],
        missingFeedback:
          "Take the state's own basis first. Write down what one outcome's probability is there, and say why the phase leaves no trace in it.",
      },
      {
        phrases: ["mixes the terms", "rotated basis", "cross term", "cross-term", "overlap with both", "overlaps both", "interference term", "the two terms add", "both terms contribute at once", "overlaps with both terms", "projects onto both", "combines both terms", "terms add before", "amplitudes add before", "interfere", "add together", "add two", "amplitudes add", "involves both", "involve both", "both amplitudes", "cos phi", "mix a and b", "add them first", "adding first", "add first", "amplitudes are summed", "off-diagonal", "off diagonal", "coherences", "both contribute", "amplitudes contribute", "both are in it", "both a and b", "make them interfere", "cancel each other", "add up or cancel", "the two meet", "sum of both", "sum of two", "added together", "combines them", "non-diagonal", "has a term depending"],
        missingFeedback:
          "You have the own-basis case. Now say what is structurally different when you project onto a vector that is not one of the state's own, and what extra piece appears in the probability as a result.",
      },
    ],
    incorrectFeedback:
      "'Phase is unobservable' is true of a global phase and false of a relative phase. Do the arithmetic in two settings: compute a probability using the state's own eigenvectors, then using eigenvectors of some other observable, and see in which of the two the phase survives the modulus.",
    partialFeedback: "One setting is covered. Do the same computation in the other one and compare which terms show up.",
    modelAnswers: [
      "In the state's own basis each outcome probability is a single squared modulus, and taking the modulus kills the phase, so it drops out and you see nothing. In a rotated basis the projection overlaps both terms at once, so a cross term survives in the probability and the phase shows up there.",
      "Measuring in the natural basis gives |c_a|^2 and |c_b|^2, which do not depend on phase at all. A different basis mixes the terms, so the two terms add before you square and the resulting interference term carries the phase.",
    ],
  },
  hints: [
    { text: "Write the state as $c_a|a\\rangle + c_b|b\\rangle$ with a relative phase carried by $c_b$, and compute $P(a)$ directly. How many terms does the expression have?" },
    { text: "Now pick a vector that is a combination of $|a\\rangle$ and $|b\\rangle$, and compute the probability of that outcome. Expand the square fully and count the terms this time." },
    { text: "One of the two calculations produced an extra term containing both coefficients at once. Say what that term does when the relative phase changes, and why the first calculation had nothing like it." },
  ],
  solution: {
    steps: [
      { description: "Measuring in the state's own basis gives $P(a)=|c_a|^2$: a single term, no cross term, so no phase dependence." },
      { description: "Measuring in a basis that mixes them requires projecting onto a new basis vector that overlaps with both original terms, producing a cross term that changes with the relative phase $\\varphi$ (proportional to $\\cos\\varphi$ for $(|a\\rangle+|b\\rangle)/\\sqrt2$)." },
    ],
    finalAnswer: "In the state's own basis each probability is a single squared modulus, so the phase drops out of it. In a rotated basis the projection overlaps both terms at once, a cross term survives, and the phase shows up there.",
  },
  explanation: {
    correctIdea: "Interference is not a property of a state alone. It depends on the relationship between the state and the chosen measurement basis.",
    whyCorrect: "This is the derivation from the lesson: $|\\langle +|\\psi\\rangle|^{2}$ picks up a cross term that $|\\langle 0|\\psi\\rangle|^{2}$ never does.",
    whyWrong: ["Saying phase is 'just never observable' ignores that a cross-basis measurement makes it directly observable."],
  },
};
