import type { ConceptualProblem } from "@/lib/problems/types";

export const thresholdDifferingValuesNotContradiction: ConceptualProblem = {
  meta: {
    slug: "threshold-differing-values-not-contradiction",
    title: "Why Threshold Theorems Quote Different Numbers",
    course: "fault-tolerance-frontiers",
    lesson: "apex/fault-tolerance-frontiers/the-threshold-theorem",
    difficulty: "master",
    estimatedMinutes: 8,
    problemType: "conceptual",
    tags: ["threshold-theorem", "surface-codes", "concatenated-codes"],
    prerequisites: ["apex/fault-tolerance-frontiers/the-threshold-theorem", "apex/fault-tolerance-frontiers/decoding-surface-codes"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Rigorous threshold theorems for concatenated codes are often quoted with proven threshold values far below 1%, while surface-code threshold estimates are often quoted at roughly percent-level physical error rates. Explain why these very different numbers are not a contradiction. What is different between the two figures?",
    placeholder:
      "Think about what kind of claim each number represents, and what was assumed and done to obtain it.",
  },
  answer: {
    type: "conceptual",
    asWritten: ["proof"],
    requiredConceptGroups: [
      {
        phrases: ["rigorous proof", "rigorous bound", "rigorus bound", "math proof", "mathematical proof", "proofs have to", "adversarial", "local stochastic", "worst-case", "worst case", "lower bound", "every error pattern", "any errors", "any bad errors", "has to hold", "must hold", "pessimistic", "conservative", "small number is proven", "smaller number is proven", "low number is proven", "one is proven", "one is proved", "one is a proof", "one is a theorem", "one is a strict", "one is guaranteed", "one is a guaranteed", "other is a theorem", "concatenated one is a theorem", "concatenated is proven", "concatenated number is proven", "concatenated proof", "proven guarantee", "proven bound", "proven vs", "proof vs", "could prove", "can promise", "math promise", "guarantee", "strict theorem", "proved mathematically", "proven mathematically", "lower limit", "from proof", "has to cover", "a proof has to","have to cover", "can certify", "proof technique"],
        missingFeedback:
          "The measured side is described. The other number is a bound, and the point is what a bound has to survive: every error pattern its assumptions permit, including ones no real device ever produces. Say why that requirement forces the constant down.",
      },
      {
        phrases: [
          "numerical",
          "numerics",
          "simulation",
          "simulated",
          "monte carlo",
          "decoder",
          "specific noise model",
          "particular noise model",
          "heuristic",
          "empirical",
          "crossover", "computer experiment", "computer pretend", "computer tests", "on a computer", "on the computer", "only estimated", "versus a measured", "vs a measured",
        ],
        missingFeedback:
          "The bound side is described. The other number is not a bound at all. Say where it comes from: running one concrete error model through one concrete matching algorithm and watching where the logical error rate crosses over. That is a measurement, and a measurement of a favorable case lands higher.",
      },
    ],
    incorrectFeedback:
      "Neither number is wrong. They belong to different codes and circuits, which really do have different thresholds, and they are different kinds of evidence. One is a lower bound that must survive the nastiest error pattern its assumptions allow, which pushes it low; the other is a measured estimate for one concrete error model and one concrete matching algorithm. Reading them as competing claims about the same quantity is the error.",
    partialFeedback:
      "One side of the comparison is described and the other is missing. Say what standard of evidence sits behind each number, and make clear that the two do not disagree: they are about different codes and circuits, and one is a bound while the other is an estimate.",
    modelAnswers: [
      "They are measuring different things. The concatenated-code number comes out of a rigorous proof that has to hold for every error pattern a local stochastic noise model allows, so it is deliberately pessimistic. The percent-level surface code figure comes from numerical simulation with a particular noise model and a specific decoder, so it is realistic but not proven.",
      "One is a proven guarantee for local stochastic noise, the other is an empirical crossover found by Monte Carlo simulation of one decoder. Different assumptions and different methods, so different numbers, not a contradiction.",
    ],
  },
  hints: [
    { text: "Ask what each number is a number about. Are the two answering the same question?" },
    { text: "Ask of each number: was it proved or measured? Then ask what a proof has to cover that a measurement does not." },
    { text: "Neither number is wrong. Part of the gap is the code and its circuits, and part is the noise model and the kind of evidence behind each number." },
  ],
  solution: {
    steps: [
      { description: "The concatenated-code threshold theorems are proven as fully rigorous mathematical theorems, typically under a fairly general local stochastic noise model. To remain valid against that worst case, the constants they can actually prove tend to be small and pessimistic, often far below 1%." },
      { description: "Surface-code threshold values, by contrast, are typically obtained by large-scale numerical simulation (e.g. Monte Carlo decoding runs) for one specific, more realistic noise model and one specific decoding algorithm. They carry no proof covering every allowed error pattern, but they come out empirically far more optimistic, roughly percent-level." },
      { description: "Comparing 'the' threshold across code families, proof techniques, and noise-model assumptions is therefore comparing answers to different questions: a different quoted number reflects different codes, assumptions and methods, not a disagreement about the underlying physics." },
    ],
    finalAnswer:
      "The gap reflects rigorous-but-pessimistic (concatenated-code proofs, local stochastic noise) versus numerical-but-realistic (surface-code simulations, specific noise model and decoder): different codes, assumptions and methods, not contradictory physics.",
  },
  explanation: {
    correctIdea:
      "Threshold values are only meaningful relative to a specific code, noise model, and proof or estimation method; they are not a single universal constant of nature.",
    whyCorrect:
      "The two numbers answer different questions. One is a bound that has to survive the nastiest error pattern its assumptions permit; the other is a measured crossing point for one particular error model run through one particular matching algorithm. They also belong to different codes and circuits, which really do have different thresholds, so part of the gap is the code and part is the method.",
    whyWrong: [
      "Assuming one of the two threshold values must simply be 'wrong', or that the two code families are being compared unfairly, rather than recognizing they are answers to genuinely different technical questions.",
    ],
  },
  relatedConcepts: ["apex/fault-tolerance-frontiers/decoding-surface-codes"],
};
