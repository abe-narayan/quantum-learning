import type { ConceptualProblem } from "@/lib/problems/types";

export const whyOutcomeIndependentDisturbance: ConceptualProblem = {
  meta: {
    slug: "why-outcome-independent-disturbance",
    title: "Why the Disturbance Doesn't Depend on Which Outcome Occurred",
    course: "operators-observables-measurement",
    lesson: "quantum-mechanics/operators-observables-measurement/sequential-measurements-and-incompatibility",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["measurement", "incompatibility"],
    prerequisites: ["quantum-mechanics/operators-observables-measurement/sequential-measurements-and-incompatibility"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Start in $|0\\rangle$, measure X, then measure $Z$. In one or two sentences, explain why $P(Z = 0)$ comes out exactly 0.5 regardless of whether the intervening X measurement gave +1 or -1.",
    placeholder: "Explain why the specific X outcome doesn't matter...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      // That there are two states to look at. Without this, "measurement always
      // gives 50 50" would pass.
      {
        phrases: [
          "both x eigenstates", "both eigenstates", "both outcomes", "both branches", "both post-measurement states",
          "both cases", "either eigenstate", "either outcome", "whichever", "plus and minus", "either x eigenstate",
          "either way", "both x states", "both x", "both states", "plus or minus", "no matter which",
          "regardless of which", "minus sign", "both are", "both have", "both give", "the two states", "two cases",
          "each of them", "differ only",
        ],
        missingFeedback:
          "The X measurement leaves the qubit in one of two states. Say which two, because the answer turns on both of them sharing a feature.",
      },
      // The feature that the two states share.
      {
        phrases: [
          "equal superposition", "equal mix", "equal weight", "same weight", "equal amplitude", "same amplitude",
          "same magnitude", "equal magnitude", "same coefficient", "same amount",
          "equally likely", "equal probability", "same probabilities", "half 0", "half and half", "50 percent",
          "50 50", "evenly split", "halfway between", "coin flip", "equator", "unbiased", "maximally uncertain",
          "uniform z", "equal angle", "1/sqrt2", "1/sqrt(2)", "1/√2", "1 over root 2",
          "only a sign", "only the sign", "only a minus", "only by a sign", "only by a phase", "just by a minus", "1/root2", "sign differs", "squaring",
          "sign goes away", "sign disappears", "sign does not matter", "sign changes nothing",
          "not affect z", "z cannot see", "insensitive to", "relative phase", "relative sign",
        ],
        missingFeedback:
          "Each X result has to be checked. Compare the two coefficient lists you get: what is identical between them, what is different, and which of those two features survives the Born rule's modulus?",
      },
    ],
    incorrectFeedback: "'Measuring X destroys the information' explains why the result is 0.5 in one case but not why the two cases agree. Write each of the two possible post-X states in the Z basis and put their coefficients side by side.",
    modelAnswers: [
      "Both X eigenstates have Z-basis coefficients of the same magnitude, differing only by a sign. Squaring removes the sign, so P(Z=0)=0.5 whichever outcome the X measurement gave.",
      "Whichever outcome you got, the state left behind is an equal superposition in the Z basis. The two cases differ only in the sign of one coefficient, and that disappears on squaring.",
    ],
  },
  hints: [
    { text: "There are two possible states after the X measurement. Write each of them out in terms of $|0\\rangle$ and $|1\\rangle$." },
    { text: "Line the two expansions up and compare coefficient by coefficient. What is identical, and what differs?" },
    { text: "The Born rule does not use the coefficient itself. Apply what it does use to each expansion, and see whether the difference you spotted still shows up in the answer." },
  ],
  solution: {
    steps: [
      { description: "$|+\\rangle=\\tfrac1{\\sqrt2}(|0\\rangle+|1\\rangle)$ and $|-\\rangle=\\tfrac1{\\sqrt2}(|0\\rangle-|1\\rangle)$ have the same magnitude coefficients on $|0\\rangle$ and $|1\\rangle$; only a relative sign differs." },
      { description: "Since probabilities depend on squared magnitudes, that sign difference is invisible to $P(Z{=}0)$, giving $0.5$ in both cases." },
    ],
    finalAnswer: "Both X-eigenstates have equal-magnitude $Z$-basis coefficients (differing only by a sign that vanishes upon squaring), so $P(Z = 0) = 0.5$ regardless of which X outcome occurred.",
  },
  explanation: {
    correctIdea: "The specific relative phase between $|0\\rangle$ and $|1\\rangle$ in an X-eigenstate doesn't affect Z-basis measurement probabilities.",
    whyCorrect: "This is a direct consequence of the Born rule depending on $|\\text{amplitude}|^2$, not the amplitude itself.",
    whyWrong: ["Assuming one X-outcome would somehow 'partially preserve' the original Z certainty misunderstands that both X-eigenstates are equally far from being Z-eigenstates."],
  },
};
