import type { ConceptualProblem } from "@/lib/problems/types";

export const why4kInsufficient: ConceptualProblem = {
  meta: {
    slug: "why-4k-insufficient",
    title: "Why 4 K Alone Isn't Cold Enough",
    course: "control-and-readout",
    lesson: "quantum-hardware/control-and-readout/cryogenic-systems",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["cryogenics"],
    prerequisites: ["quantum-hardware/control-and-readout/cryogenic-systems"],
  },
  question: {
    type: "conceptual",
    prompt: "Using $\\bar n=1/(\\exp(\\hbar\\omega/k_BT)-1)$ for a 5 GHz qubit, explain why 4K, despite being extremely cold by everyday standards, is still insufficient for reliable qubit operation.",
    placeholder: "At 4K, the thermal occupation n̄ is approximately..., which means...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["about 16", "around 16", "approximately 16", "16.2", "is 16", "equals 16", "greater than 1", "greater than one", "above 1", "above one", "exceeds 1", "well over 1", "much larger than 1", "number of 16", "n̄≈16", "roughly 16", "like 16", "sixteen", "16 thermal", "16", "kt far exceeds", "kt is much bigger", "kt is bigger than", "hotter than the qubit"],
        missingFeedback:
          "Give the value of n̄ at 4K, and say how it compares with the threshold value of one.",
      },
      {
        phrases: ["thermally populated", "randomized", "not reliably ground state", "not in the ground state", "already excited", "often excited", "thermally excited", "wont start in the ground", "cant trust it to start", "excited by heat", "randomized by heat", "thermaly populated", "random state", "excited", "knocked up", "kicking", "kicked", "flipping it", "random mix", "mixed state", "thermal mixture", "maximally mixed", "equally populated", "nearly as full", "cant initialize", "cannot initialize", "cannot start from", "wont start", "not reliably occupied", "not reliably populated", "cannot be prepared", "no reliable", "jumble", "rules out ground state", "wont stay in", "full of thermal photons"],
        missingFeedback:
          "You have the number. Now say what it means physically for the qubit: what state is it actually sitting in when that quantity is that size?",
      },
    ],
    incorrectFeedback: "Give the actual figure for a 5 GHz qubit at 4 K, then say what it means physically. A figure of that size is the average count of thermal quanta sitting in the mode before anything has been done to it, so the question to answer is what the qubit is doing when the circuit starts.",
    partialFeedback: "Good. Now finish the physical reading: say what a count that far above unity does to the qubit's starting condition, before a single gate has run.",
    modelAnswers: [
      "At 4K the table gives n-bar of about 16, which is much larger than 1. That means the qubit mode is thermally populated rather than sitting reliably in its ground state, so the state gets randomized before you can compute with it.",
      "The mean photon number at 4K comes out well over 1, around 16. Once it exceeds 1 the mode is significantly thermally populated and the qubit is not reliably ground state.",
    ],
  },
  hints: [
    { text: "Evaluate the formula for a 5 GHz qubit at 4 K: $\\hbar\\omega/k_BT$ comes out near 0.06." },
    { text: "An occupation figure well over unity means many thermal quanta share the mode on average." },
    { text: "Ask what that does to the qubit before the circuit begins: is it sitting reliably anywhere, or is it being kicked around?" },
  ],
  solution: {
    steps: [
      { description: "At 4K, $\\bar{n} \\approx 16.2$ for a 5 GHz qubit, well above 1." },
      { description: "$\\bar{n}\\gg 1$ means the mode is significantly thermally populated: on average many thermal photons occupy it, rather than the qubit reliably sitting in its ground state." },
      { description: "Computation would therefore start from an effectively randomized, thermally mixed state rather than a well-defined $|0\\rangle$. That is unusable for reliable quantum computation, despite 4K being 'very cold' in everyday terms." },
    ],
    finalAnswer: "$\\bar{n} \\approx 16$ at 4K means the qubit mode is significantly thermally populated, not reliably in its ground state. 4K is cold, but still far too warm by this particular physical standard.",
  },
  explanation: {
    correctIdea: "At 4 K a 5 GHz mode holds about 16 thermal photons. It is thermally populated, so the qubit does not stay in its ground state.",
    whyCorrect: "$\\bar{n}$ counts how many thermal quanta share the qubit's mode on average. A value near 16 means the qubit is being kicked between its levels constantly before the circuit even starts, so 'cold' has to be judged against $\\hbar\\omega/k_B$ rather than against room temperature.",
    whyWrong: ["Saying '4K just isn't quite cold enough' without citing the specific $\\bar{n} \\approx 16$ value or its implication for ground-state reliability misses the quantitative point."],
  },
};
