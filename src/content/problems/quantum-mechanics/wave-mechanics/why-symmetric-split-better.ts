import type { ConceptualProblem } from "@/lib/problems/types";

export const whySymmetricSplitBetter: ConceptualProblem = {
  meta: {
    slug: "why-symmetric-split-better",
    title: "Ordering the Split-Operator Steps",
    course: "wave-mechanics",
    lesson: "quantum-mechanics/wave-mechanics/numerically-evolving-quantum-states",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["split-operator", "numerical-methods"],
    prerequisites: ["quantum-mechanics/wave-mechanics/numerically-evolving-quantum-states"],
  },
  question: {
    type: "conceptual",
    prompt:
      "In one or two sentences, explain why the symmetric (Strang) split applies the potential phase as two half-steps surrounding a single full kinetic step, rather than one full potential step followed by one full kinetic step.",
    placeholder: "Explain the benefit of the symmetric ordering...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "cancel", "symmetric", "symmetry", "half-step", "half step", "half steps", "strang",
          "palindromic", "mirror", "sandwich", "instead of dt squared", "drops out", "removes", "eliminates", "balanced", "backwards", "both ends", "each side", "time reversible", "lopsided"],
        missingFeedback:
          "Say what it is about the arrangement of the steps that does the work: what happens between the two half-steps?",
      },
      {
        phrases: [
          "second order", "third order", "higher order", "higher order accuracy", "leading error",
          "first order error", "biggest error", "commutator error", "error per step",
          "smaller error than", "more accurate", "dt cubed", "dt^2", "dt^3",
          "biggest mistake", "error is smaller", "more precise", "closer to the true",
          "one order of accuracy", "gain one order", "smaller order", "mistake",
        ],
        missingFeedback:
          "Say what the symmetric arrangement buys you numerically. Compare the size of the error left behind with what the plainer ordering leaves.",
      },
    ],
    incorrectFeedback: "'More accurate' or 'more stable' is not yet an explanation, because it does not say in what sense. The comparison is between two error terms: work out the per-step error of each arrangement in powers of $\\Delta t$ and compare the leading powers.",
    partialFeedback: "Say explicitly that the improvement is in the order of accuracy, not merely 'more careful' evolution.",
    modelAnswers: [
      "The symmetric ordering, half a potential step on each side of a full kinetic step, makes the leading Trotter error terms cancel between the two halves. That is Strang splitting, and it buys higher order accuracy for the same number of transforms.",
      "Splitting the potential into two half-steps around the kinetic step is symmetric in time, so the leading error cancels and you get higher order accuracy at the same cost.",
    ],
  },
  hints: [
    { text: "Two operators that do not commute cannot be exponentiated one at a time for free. Write down the size of that cost for the naive arrangement, in powers of $\\Delta t$." },
    { text: "Now do the same for the arrangement that applies the potential in two pieces around the kinetic step. Expand both one order beyond where they first differ." },
    { text: "The two expansions agree at leading order and part company after that. Ask which term dropped out of the second one, and what it is about the arrangement's mirror structure that removed it." },
  ],
  solution: {
    steps: [
      { description: "The naive (single-ordering) split has $O(\\Delta t^2)$ error per step, from the commutator $[\\hat T,\\hat V]$." },
      { description: "Splitting the potential step symmetrically around the kinetic step cancels this leading term, giving $O(\\Delta t^3)$ error per step for the same computational cost." },
    ],
    finalAnswer: "The symmetric ordering cancels the leading-order Trotter error, so the error in each step is $O(dt^3)$ instead of $O(dt^2)$, for the same cost.",
  },
  explanation: {
    correctIdea: "A small change in ordering (splitting the potential step in half) is a well-known accuracy improvement in numerical time evolution.",
    whyCorrect: "This is why the lesson's time step is arranged as potential-half, kinetic, potential-half.",
    whyWrong: ["Saying the symmetric version 'preserves norm better' is incorrect: both orderings preserve norm exactly, since each factor is a pure phase. The difference is in accuracy, not norm conservation."],
  },
};
