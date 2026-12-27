import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const threeKindsOfAdvantageClaims: MultipleChoiceProblem = {
  meta: {
    slug: "three-kinds-of-advantage-claims",
    title: "Matching Algorithms to Their Kind of Advantage Claim",
    course: "quantum-algorithms-ii",
    lesson: "quantum-computing/quantum-algorithms-ii/capstone-hybrid-algorithms-nisq-and-honest-scope",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "multiple-choice",
    tags: ["capstone", "quantum-advantage"],
    prerequisites: ["quantum-computing/quantum-algorithms-ii/capstone-hybrid-algorithms-nisq-and-honest-scope"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Which pairing correctly matches each algorithm to its kind of speedup guarantee?",
    options: [
      { id: "a", text: "Grover's = provably optimal; Deutsch-Jozsa = promise-dependent exponential, against deterministic classical algorithms; QAOA = heuristic, with only narrow per-depth, per-graph-family ratio results" },
      { id: "b", text: "All three algorithms carry the same kind of guarantee: provably optimal" },
      { id: "c", text: "Grover's = heuristic; Deutsch-Jozsa = provably optimal; QAOA = promise-dependent" },
      { id: "d", text: "None of the three algorithms in these courses carry any formal guarantee" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "These are three different kinds of claim. Treating them as identical erases the distinction the course built across two lessons.",
      c: "This reverses Grover's and Deutsch-Jozsa's actual guarantees, and mischaracterizes QAOA as promise-dependent when it's a heuristic whose proven results are narrow.",
      d: "Grover's and Deutsch-Jozsa both carry proven mathematical guarantees. QAOA has no general guarantee, only narrow depth-and-graph-specific ratio results.",
    },
    defaultIncorrectFeedback: "Recall Quantum Algorithms I's capstone (Grover's, Deutsch-Jozsa) and this course's capstone (QAOA) separately.",
  },
  hints: [
    { text: "Grover's speedup was proven optimal for unstructured search generally." },
    { text: "Deutsch-Jozsa's exponential speedup depends entirely on its specific promise, and holds against deterministic classical algorithms only." },
    { text: "QAOA has no general performance guarantee. Its proven ratios are narrow (one depth, one graph family), so it is judged empirically, worked example by worked example." },
  ],
  solution: {
    steps: [{ description: "Grover's = provably optimal; Deutsch-Jozsa = promise-dependent exponential, against deterministic classical algorithms; QAOA = heuristic, with only narrow per-depth, per-graph-family ratio results." }],
    finalAnswer: "Grover's = provably optimal; Deutsch-Jozsa = promise-dependent exponential, against deterministic classical algorithms; QAOA = heuristic, with only narrow ratio results.",
  },
  explanation: {
    correctIdea: "Recognizing these as three distinct categories, rather than interchangeable synonyms for 'quantum is faster', is the synthesis point across both algorithms courses.",
    whyCorrect: "This matches exactly the distinctions drawn in Quantum Algorithms I's capstone and reinforced in this course's own capstone.",
    whyWrong: [
      { optionId: "b", text: "Collapses three different kinds of claim into one, erasing the distinction this course built across two lessons." },
      { optionId: "c", text: "Reverses Grover's and Deutsch-Jozsa's guarantees, and calls QAOA promise-dependent when it is a heuristic whose proven results are narrow." },
      { optionId: "d", text: "Grover's and Deutsch-Jozsa both carry proven mathematical guarantees. QAOA has no general guarantee." },
    ],
  },
};
