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
    prompt: "Which of these correctly says what is proved about the speedup of Grover's search, the Deutsch-Jozsa algorithm and QAOA?",
    options: [
      { id: "a", text: "Grover's = provably optimal; Deutsch-Jozsa = promise-dependent exponential, against classical algorithms that must be certain; QAOA = heuristic, with only narrow per-depth, per-graph-family ratio results" },
      { id: "b", text: "All three carry the same kind of guarantee: each is provably optimal against every classical method, for every input and at every circuit depth" },
      { id: "c", text: "Grover's = heuristic, checked only case by case; Deutsch-Jozsa = provably optimal for every function, with no promise; QAOA = promise-dependent exponential on special graphs" },
      { id: "d", text: "None of the three carries any formal guarantee: Grover's search, Deutsch-Jozsa and QAOA are all judged only empirically, by running worked examples" },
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
    { text: "Take the three algorithms one at a time. What, if anything, has been proved about each, and against what?" },
    { text: "For Grover, ask whether a matching lower bound exists. For Deutsch-Jozsa, ask what must be assumed about the input and which kind of classical opponent is beaten." },
    { text: "For QAOA, ask whether its proven ratios hold for every graph and every depth, or only for particular cases." },
  ],
  solution: {
    steps: [
      { description: "Grover: a lower bound over all quantum algorithms matches its $O(\\sqrt{N})$ query count, so it is provably optimal." },
      { description: "Deutsch-Jozsa: given the promise, one quantum query decides. A classical algorithm that must be certain can need $2^{n-1}+1$ queries, and the exponential gap is against that opponent." },
      { description: "QAOA: there is no general guarantee, only proven approximation ratios for particular depths and graph families." },
    ],
    finalAnswer: "Grover's = provably optimal; Deutsch-Jozsa = promise-dependent exponential, against classical algorithms that must be certain; QAOA = heuristic, with only narrow ratio results.",
  },
  explanation: {
    correctIdea: "A proof of optimality, a speedup that holds under a promise, and a heuristic are three different claims, and the phrase 'quantum is faster' hides the difference.",
    whyCorrect: "Grover's query count is matched by a lower bound over all quantum algorithms, Deutsch-Jozsa's exponential gap needs its promise and an opponent that must be certain, and QAOA has no general guarantee.",
    whyWrong: [
      { optionId: "b", text: "Collapses three different kinds of claim into one, erasing the distinction this course built across two lessons." },
      { optionId: "c", text: "Reverses Grover's and Deutsch-Jozsa's guarantees, and calls QAOA promise-dependent when it is a heuristic whose proven results are narrow." },
      { optionId: "d", text: "Grover's and Deutsch-Jozsa both carry proven mathematical guarantees. QAOA has no general guarantee." },
    ],
  },
};
