import type { NumericProblem } from "@/lib/problems/types";

const n = 12;
const value = 2 ** (n - 1) + 1;

export const djClassicalQueriesN12: NumericProblem = {
  meta: {
    slug: "dj-classical-queries-n12",
    title: "Deutsch-Jozsa's Exact Classical Query Count at n=12",
    course: "advanced-algorithms-and-complexity",
    lesson: "quantum-mastery/advanced-algorithms-and-complexity/bqp-and-oracle-complexity",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["bqp", "oracle-complexity", "deutsch-jozsa"],
    prerequisites: ["quantum-mastery/advanced-algorithms-and-complexity/bqp-and-oracle-complexity"],
  },
  question: {
    type: "numeric",
    prompt: "A function $f$ from $n$-bit strings to one bit is promised to be either constant or balanced (0 on exactly half of the inputs). For $n = 12$, what is the exact (zero-error) worst-case classical deterministic query count needed to decide which (the Deutsch-Jozsa problem)?",
    inputHint: "an integer",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0,
    incorrectFeedback: "Count the most queries that can all return the same value while a balanced function is still possible, out of $2^{12}$ inputs. Then ask what it takes to settle the question.",
    nearMisses: [
      { value: 2048, feedback: "2048 is $2^{n-1}$, half of the inputs. If all those answers agree, a balanced function could still give the other value on every remaining input, so the question is not yet decided." },
      { value: 4096, feedback: "4096 is $2^n$, every input. The algorithm can stop earlier, because a balanced function cannot give one value on more than half of the inputs." },
    ],
  },
  hints: [
    { text: "Think about the worst case, where every query so far has returned the same value. Ask how long a balanced function can keep doing that." },
    { text: "A balanced function takes each value on exactly half of the $2^n = 4096$ inputs." },
    { text: "So half of the inputs can all return one value with both cases still possible. Ask what one further query settles, whichever value it returns." },
  ],
  solution: {
    steps: [
      { description: "A balanced function returns the same value on at most $2^{n-1}$ inputs. After that many equal answers both cases are still possible, and one more query decides, so the worst case is $2^{n-1}+1$." },
      { description: "For $n = 12$: $2^{11}+1 = 2048+1 = 2049$." },
    ],
    finalAnswer: `${value}`,
  },
  explanation: {
    correctIdea: "A deterministic algorithm can't certify constant-vs-balanced until it has seen more than half of all $2^n$ inputs.",
    whyCorrect: "Seeing exactly half of the inputs, all equal, is still consistent with either promise until one more query is made, whichever value it returns, forcing $2^{n-1}+1$ queries in the worst case.",
    whyWrong: ["This exact bound applies only to zero-error classical algorithms; with bounded error, $O(1)$ random queries suffice regardless of $n$, a very different number."],
  },
};
