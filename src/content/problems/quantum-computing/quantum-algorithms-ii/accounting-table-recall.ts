import type { ConceptualProblem } from "@/lib/problems/types";

export const accountingTableRecall: ConceptualProblem = {
  meta: {
    slug: "accounting-table-recall",
    title: "What Shor's Speedup Needs from Its Circuit",
    course: "quantum-algorithms-ii",
    lesson: "quantum-computing/quantum-algorithms-ii/capstone-hybrid-algorithms-nisq-and-honest-scope",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["capstone", "scope"],
    prerequisites: ["quantum-computing/quantum-algorithms-ii/capstone-hybrid-algorithms-nisq-and-honest-scope"],
  },
  question: {
    type: "conceptual",
    prompt: "Grover's speedup is counted in oracle queries, so what is inside the oracle can be left open. Shor's speedup is a claim about the running time of factoring. What does that claim need from the circuit that computes $a^x \\bmod N$, and why does a simulation that writes the state in directly not show it?",
    placeholder: "Think about how large the circuit is allowed to be, and what the simulation has to compute...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["polynomial", "efficient circuit", "computed efficiently", "implemented efficiently", "built efficiently", "done efficiently", "be efficient", "few enough gates", "small number of gates", "reasonable number of gates", "grow slowly", "grows slowly", "fast circuit", "quick circuit", "cheap circuit", "circuit is cheap", "has to be cheap", "few gates", "not too many gates", "effecient", "poly size", "poly time", "poly many", "small enough", "not grow exponential", "increase slowly", "not take forever", "be quick", "to be fast", "must be fast", "be small", "o(n^3)", "be few", "poly(log"],
        missingFeedback:
          "Say what the circuit for $a^x \\bmod N$ has to be like for the total running time to stay short. How may its size grow as $N$ gets longer?",
      },
      {
        phrases: ["every x", "all x", "every value", "all values", "all the values", "all 2^t", "2^t values", "each x", "each value", "every input", "all inputs", "all the inputs", "brute force", "classically", "classical work", "classical computer", "normal computer", "exponential time", "exponential work", "exponentially many", "2^t steps", "one by one", "one at a time", "by hand", "tabulat", "exponential in", "all the answers", "all the sums", "all the maths", "classical evaluations", "exponential classical", "not build this circuit", "not build the circuit"],
        missingFeedback:
          "Now say what the simulation does in place of that circuit. How many values of $x$ does it have to work out, and on what kind of machine?",
      },
    ],
    asWritten: ["laptop"],
    incorrectFeedback: "There is no oracle to assume in factoring, so the cost of the arithmetic counts. Ask how many gates the circuit may use, and what a program has to compute to write the state down without it.",
    partialFeedback: "One half is there. The question asks both what the circuit must be and what the simulation does instead.",
    modelAnswers: [
      "The circuit must compute a^x mod N with a number of gates that is polynomial in the number of digits of N. The simulation instead works out a^x mod N classically for all 2^t values of x, so it says nothing about whether the quantum version is fast.",
      "It has to be an efficient circuit, one whose size grows slowly with the number of digits. Writing the state in directly means computing every value of a^x mod N one by one, which is exponential work.",
    ],
  },
  hints: [
    { text: "Factoring hands you no black box. The arithmetic inside the circuit is part of the running time." },
    { text: "Think about how the gate count may grow as the number being factored gets more digits." },
    { text: "To write $1/\\sqrt{2^t}$ at each index $(x,\\,a^x \\bmod N)$, what does a program have to calculate first?" },
  ],
  solution: {
    steps: [
      { description: "The claim compares total running times, so $a^x \\bmod N$ must be computed by a circuit whose gate count is polynomial in the number of digits of $N$. Such reversible arithmetic circuits exist, although building them is a large piece of engineering." },
      { description: "A simulation that writes the state in directly computes $a^x \\bmod N$ classically for all $2^t$ values of $x$. That work is exponential in the number of digits, so it reproduces the state and shows nothing about speed." },
    ],
    finalAnswer: "The circuit for $a^x \\bmod N$ must be efficient, with a gate count polynomial in the number of digits of $N$. Writing the state in directly computes all $2^t$ values classically, so it does not show that speedup.",
  },
  explanation: {
    correctIdea: "A query count leaves out the cost of the oracle. A running time for factoring has to include the cost of the arithmetic.",
    whyCorrect: "The function $a^x \\bmod N$ is a particular piece of arithmetic, not a black box, and the speedup holds because a polynomial-size quantum circuit can compute it.",
    whyWrong: ["Seeing the correct peaks in a simulation does not show that a quantum computer can reach them quickly. The peaks depend only on the state, and the speed depends on how the state is made."],
  },
};
