import type { ConceptualProblem } from "@/lib/problems/types";

export const aGentlerDetector: ConceptualProblem = {
  meta: {
    slug: "a-gentler-detector",
    title: "Would a Gentler Detector Beat the Limit?",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/the-uncertainty-principle",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["uncertainty", "position-momentum"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/the-uncertainty-principle"],
  },
  question: {
    type: "conceptual",
    prompt:
      "A friend says: \"Looking at an electron always gives it a kick. That is why $\\Delta x\\,\\Delta p$ cannot be small. With a gentler detector we could get below the limit.\" Explain why a gentler detector would not help, and where the limit comes from.",
    placeholder: "Explain in your own words...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "from different electrons", "on different electrons", "using different electrons", "separate electrons", "separate groups", "on the other half", "different groups", "two groups of electrons", "fresh electron", "fresh electrons",
          "never measure the same", "never measured twice", "not the same electron", "not the same electrons", "each electron is measured once", "each electron only gets measured",
          "different copies", "separate copies", "fresh copies", "two lists", "separate lists",
          "property of the state", "limit on the state", "limit on states", "about the state", "belongs to the state", "spread of the state", "spread in the state", "state itself", "part of the state", "built into the electron", "built into the state", "uncertainty is in the electron",
          "intrinsic property", "inherent property", "fundamental property", "how the electron was prepared", "how the electron is prepared", "how it was prepared", "how it is prepared", "comes from the preparation",
          "detector is not the cause", "detector is not to blame", "not the detector", "not a limitation of instruments", "not a limit of the detector", "nothing to do with the detector",
          "kick is not the reason", "kick is not the cause", "kick is not why", "kick does not matter", "kick can not matter", "kick does not explain", "kick can not explain", "not because of the kick", "not caused by the kick", "nothing to do with the kick",
          "limit is there before", "spread is there before", "exists before you", "exists before the measurement", "exists before any measurement", "there before anyone measures", "there before anyone looks",
          "even with a perfect detector", "even if the detector is perfect", "even a perfect detector", "even with no kick", "even without a kick", "even a detector with no kick", "even if nothing is disturbed", "even without disturbing",
          "not about the measurement", "not about measuring", "not about measurement", "not how it is measured", "not caused by the measurement", "not caused by measuring", "not caused by measurement", "nothing to do with measuring", "nothing to do with the measurement",
          "not the observer effect", "not measurement error",
        ],
        missingFeedback:
          "You have the reason from waves. Now deal with the kick: think about how the two lists of results behind the two spreads are made.",
      },
      {
        phrases: [
          "many wavelengths", "different wavelengths", "range of wavelengths", "mix of wavelengths", "several wavelengths", "lots of wavelengths", "spread of wavelengths", "one exact wavelength", "single exact wavelength", "no definite wavelength",
          "made of many momenta", "contains many momenta", "contain many momenta", "contain a lot of momenta", "contains a lot of momenta", "contain lots of momenta", "contains a range of momenta", "contains a wide range of momenta", "needs many momenta", "needs a range of momenta", "needs a wide range of momenta",
          "short pulse", "narrow pulse", "wave pulse", "wave packet", "sum of waves", "adding up waves",
          "localize a wave", "localized wave", "confine a wave", "confined wave", "squeeze a wave", "squeeze the wave", "wave in a small region", "wave in a small space",
          "wave goes on forever", "wave would go on forever", "wave nature of electrons", "wave nature of the electron",
        ],
        missingFeedback:
          "You have said why the detector is not to blame. Now say where the limit does come from: what does it take to build a wave that is large in only one small region?",
      },
    ],
    // "Different electrons get different kicks" is the mistake, and so is "you cannot avoid the kick".
    asWritten: ["electrons", "kick"],
    incorrectFeedback:
      "Two things are needed. First ask whether the electrons whose momentum you record were ever hit by a position measurement. Then think about how a wave can be confined to a small region.",
    partialFeedback:
      "One part is there. The explanation needs two: why the kick is not the cause, and what is.",
    modelAnswers: [
      "The two spreads come from different electrons prepared the same way, so the momentum results were never disturbed by a position measurement. The limit comes from waves: a wave in a small region is made of many wavelengths, and each wavelength is a different momentum.",
      "its a property of the state not the detector. the electron is a wave and a short pulse needs lots of different wavelengths so the momentum is spread out",
      "Even with a perfect detector the spread is there, because a narrow pulse contains a wide range of momenta.",
      "The limit is there before anyone measures. An electron behaves like a wave, and a wave with one exact wavelength has no single place.",
    ],
  },
  hints: [
    { text: "Recall how $\\Delta x$ and $\\Delta p$ are found. How many times do you measure any one electron?" },
    { text: "If the kick were the cause, which results would it have to change? Check whether those results could have been affected." },
    { text: "Now leave the detector out. The momentum of an electron is tied to the length of its wave. Ask what it takes to squeeze such a wave." },
  ],
  solution: {
    steps: [
      { description: "$\\Delta x$ is the spread of position results from one group of electrons. $\\Delta p$ is the spread of momentum results from another group, prepared in the same way. Each electron is measured once, so no kick from a position measurement enters the momentum results." },
      { description: "The limit comes from the wave. One exact momentum means one exact wavelength, and such a wave has no single place.", latex: "p = \\frac{h}{\\lambda}" },
      { description: "A wave that is large in only one small region is a sum of many wavelengths, so it has many momenta. This holds for the state before anyone measures it, and a gentler detector does not change it.", latex: "\\Delta x\\,\\Delta p \\ge \\frac{\\hbar}{2}" },
    ],
    finalAnswer:
      "The position results and the momentum results come from different electrons, each measured once, so a kick cannot be the cause. The limit belongs to the state: a wave confined to a small region is made of many wavelengths, and so of many momenta.",
  },
  explanation: {
    correctIdea: "The limit is a property of the state, because a short pulse is made of many wavelengths and so of many momenta.",
    whyCorrect:
      "A measurement can disturb an electron, and there are separate formulas for that. The relation between the two standard deviations holds even if nothing is disturbed.",
    whyWrong: [
      "Saying that detectors can never be gentle enough still makes the detector the cause.",
      "Saying that our knowledge is incomplete does not explain why there is a smallest product, or why it contains Planck's constant.",
    ],
  },
};
