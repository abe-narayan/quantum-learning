import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const threeWallsClassificationMc: MultipleChoiceProblem = {
  meta: {
    slug: "three-walls-classification-mc",
    title: "Classifying the Course's Three Walls",
    course: "advanced-algorithms-and-complexity",
    lesson: "quantum-mastery/advanced-algorithms-and-complexity/capstone-what-scale-actually-requires",
    difficulty: "master",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["capstone", "synthesis"],
    prerequisites: ["quantum-mastery/advanced-algorithms-and-complexity/capstone-what-scale-actually-requires"],
  },
  question: {
    type: "multiple-choice",
    prompt: "The $O(2^{-n})$ gradient variance scaling of barren plateaus and Trotterization's $t^2\\Vert [A,B]\\Vert/2n$ error bound are both 'walls' this capstone names. What do they have in common, as this capstone characterizes them?",
    options: [
      { id: "a", text: "Both are quantitative, derived scaling laws describing a real cost or degradation, not proofs that the underlying task is impossible" },
      { id: "b", text: "Both are asymptotic statements whose constants are unknown, so neither can be turned into a concrete resource estimate for a given circuit" },
      { id: "c", text: "Both are unconditional complexity-theoretic separations between BPP and BQP, established without any further assumption" },
      { id: "d", text: "Neither has been verified numerically anywhere in this course; both are asserted on the authority of the published literature" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Trotter's bound carries its constant, $t^2\\Vert [A,B]\\Vert/2n$, and holds at every $n$. The variance law $O(2^{-n})$ names no constant, but one measured size fixes the scale well enough for an estimate. Both turn into numbers.",
      c: "Neither result concerns BPP vs BQP directly; that is the separate concern of BQP and Oracle Complexity (oracle separations), not what the Trotter and barren-plateau results established.",
      d: "Both were verified numerically in this course: the Trotter bound against exact matrix exponentiation on a real 2-qubit Hamiltonian, the variance law against a real multi-qubit ansatz's measured gradient variance.",
    },
    defaultIncorrectFeedback: "Recall the capstone's explicit point that none of the walls proves quantum advantage impossible; these two are quantitative scaling laws with active research pushing against them.",
  },
  hints: [
    { text: "The capstone explicitly warns against reading any of the three walls as a no-go theorem against quantum advantage." },
    { text: "Both were numerically verified directly in their respective lessons, not just cited." },
    { text: "Both describe how a cost (error, or gradient magnitude) scales with a parameter (step count, or qubit count), not whether the task is possible at all." },
  ],
  solution: {
    steps: [
      { description: "The Trotter bound describes how simulation error scales with step count and Hamiltonian structure." },
      { description: "The barren-plateau result describes how gradient variance scales with qubit count and circuit depth." },
      { description: "Both are derived, numerically verified quantitative scaling laws: real costs to manage, not proofs that the underlying task is impossible." },
    ],
    finalAnswer: "Both are quantitative, derived scaling laws describing a real cost, not proofs that the underlying task is impossible.",
  },
  explanation: {
    correctIdea: "This capstone's central methodological point is the difference between a quantified cost and an impossibility proof.",
    whyCorrect: "Both lessons derived explicit formulas and verified them against real computation, giving actionable numbers rather than qualitative claims.",
    whyWrong: [
      { optionId: "b", text: "Treats both as unusable asymptotics. The Trotter bound states its constant, and the variance law, though stated only as an order, was measured on a concrete ansatz in its own lesson." },
      { optionId: "c", text: "Neither result concerns BPP versus BQP. That is the separate topic of oracle separations in BQP and Oracle Complexity." },
      { optionId: "d", text: "Both were verified numerically in this course: the Trotter bound against exact matrix exponentiation, the variance law against a real ansatz's measured gradient variance." },
    ],
  },
};
