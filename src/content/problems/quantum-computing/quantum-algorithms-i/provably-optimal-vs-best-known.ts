import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const provablyOptimalVsBestKnown: MultipleChoiceProblem = {
  meta: {
    slug: "provably-optimal-vs-best-known",
    title: "What Is Proven About Grover and About Deutsch-Jozsa",
    course: "quantum-algorithms-i",
    lesson: "quantum-computing/quantum-algorithms-i/capstone-comparing-quantum-advantage",
    difficulty: "advanced",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["quantum-advantage", "capstone"],
    prerequisites: ["quantum-computing/quantum-algorithms-i/capstone-comparing-quantum-advantage"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Which statement is right about what has been proven for Grover's search and for the Deutsch-Jozsa problem?",
    options: [
      { id: "a", text: "Grover's $\\Omega(\\sqrt{N})$ bound is proven against every quantum algorithm; Deutsch-Jozsa's gap needs its promise and exists only against classical algorithms that must be certain" },
      { id: "b", text: "Deutsch-Jozsa's speedup is the proven optimal one; Grover's $\\Omega(\\sqrt{N})$ is only the best bound found so far" },
      { id: "c", text: "Both gaps hold against every classical algorithm, randomized ones included" },
      { id: "d", text: "Neither result has been proven; both rest on how the algorithms behave when run" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "This reverses the two results: Grover's bound is the one proven optimal.",
      c: "That holds for Grover's problem only. Allow a randomized classical algorithm a very small error and it solves Deutsch-Jozsa with a number of queries that does not grow with n.",
      d: "Both results are mathematical theorems, derived and, in Grover's case, proven optimal. Neither rests on experiment.",
    },
    defaultIncorrectFeedback: "Recall which of the two lessons mentioned a proven $\\Omega(\\sqrt{N})$ lower bound for unstructured search specifically.",
  },
  hints: [
    { text: "The capstone lesson specifically credits a proven lower bound to unstructured search." },
    { text: "That lower bound applies to Grover's problem, not Deutsch-Jozsa's." },
    { text: "Deutsch-Jozsa's advantage depends on its promise. Ask also what a classical algorithm can do if it may query random inputs and be wrong with a small probability." },
  ],
  solution: {
    steps: [
      { description: "Grover's $\\Omega(\\sqrt{N})$ bound is a proven fact about unstructured search: it holds for every quantum algorithm." },
      { description: "Deutsch-Jozsa's speedup needs its promise. It is exponential only against a classical algorithm that must be certain: with random queries and a small chance of error, a number of queries that does not grow with $n$ is enough." },
    ],
    finalAnswer: "Grover's $\\Omega(\\sqrt{N})$ lower bound is proven against any quantum algorithm; Deutsch-Jozsa's separation needs its promise and holds only against classical algorithms that must be certain.",
  },
  explanation: {
    correctIdea: "Optimality (proven best possible) and separation (a specific algorithm beating a specific classical bound) are different strengths of claim.",
    whyCorrect: "This distinction is exactly what the capstone lesson's 'why Grover's speedup is optimal' section establishes.",
    whyWrong: [
      { optionId: "b", text: "Reverses the two results. Grover's bound is the one proven optimal." },
      { optionId: "c", text: "A randomized classical algorithm with a small error probability closes Deutsch-Jozsa's gap. Only Grover's separation survives once errors are allowed." },
      { optionId: "d", text: "Both results are mathematical theorems, not experimental observations." },
    ],
  },
};
