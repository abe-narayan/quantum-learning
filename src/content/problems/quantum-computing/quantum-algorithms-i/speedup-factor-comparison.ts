import type { NumericProblem } from "@/lib/problems/types";

const n = 16;
const djClassical = 2 ** (n - 1) + 1;
const value = djClassical; // the DJ speedup factor at n=16, since quantum queries = 1

export const speedupFactorComparison: NumericProblem = {
  meta: {
    slug: "speedup-factor-comparison",
    title: "Deutsch-Jozsa's Speedup Factor at n=16",
    course: "quantum-algorithms-i",
    lesson: "quantum-computing/quantum-algorithms-i/capstone-comparing-quantum-advantage",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["quantum-advantage", "capstone"],
    prerequisites: ["quantum-computing/quantum-algorithms-i/capstone-comparing-quantum-advantage"],
  },
  question: {
    type: "numeric",
    prompt: "For $n = 16$ input bits, how many queries does a deterministic classical algorithm need, in the worst case, to be certain whether $f$ is constant or balanced? Deutsch-Jozsa needs one query, so this count is also the factor by which it wins.",
    inputHint: "as an integer",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0,
    incorrectFeedback: "In the worst case every answer so far is the same. Count how many identical answers a balanced function on $2^{16}$ inputs can give. One more query settles it.",
    nearMisses: [
      { value: 2 ** (n - 1), feedback: "$2^{15}$ is the number of inputs that can still leave the answer ambiguous. One more query is needed to settle it, hence the +1." },
      { value: 2 ** n, feedback: "$2^{16}$ is the full input count. The classical worst case only needs to check just over half of them, $2^{n-1} + 1$." },
      { value: 2 ** n + 1, feedback: "The exponent is $n-1$, not $n$: the ambiguity is resolved once you have seen one more than half the inputs." },
    ],
  },
  hints: [
    { text: "Picture the unluckiest run: every query returns the same value. How long can that go on if $f$ is balanced?" },
    { text: "Powers of two double each step: $2^{10} = 1024$, so $2^{15} = 1024 \\times 32$." },
    { text: "Add the +1. The worst case is one query past the halfway point, not the halfway point itself." },
  ],
  solution: {
    steps: [{ description: "$2^{15} + 1 = 32768 + 1 = 32769$." }],
    finalAnswer: `${value}`,
  },
  explanation: {
    correctIdea: "The classical worst-case bound grows exponentially with n, while the quantum algorithm stays at 1 query for every n.",
    whyCorrect: "This is why the gap widens so fast as $n$ grows, as the capstone's worked example showed at $n = 10$.",
    whyWrong: ["Using $2^n$ instead of $2^{n-1}+1$ overstates the classical bound; both the halving and the +1 matter to the worst-case count."],
  },
};
