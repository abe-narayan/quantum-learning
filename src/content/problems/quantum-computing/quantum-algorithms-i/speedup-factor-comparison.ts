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
    prompt: "A function $f$ from $n$ bits to one bit is promised to be either constant or balanced (equal to 0 on exactly half of its inputs). For $n = 16$ input bits, how many queries does a deterministic classical algorithm need, in the worst case, to be certain whether $f$ is constant or balanced? Deutsch-Jozsa needs one query, so this count is also the factor by which it wins.",
    inputHint: "as an integer",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0,
    incorrectFeedback: "In the worst case every answer so far is the same. Count how many identical answers a balanced function on $2^{16}$ inputs can give. One more query settles it.",
    nearMisses: [
      { value: 2 ** (n - 1), feedback: "A balanced $f$ can return the same value on all of $2^{15}$ inputs, so after that many identical answers you still cannot tell it from a constant one." },
      { value: 2 ** n, feedback: "$2^{16}$ is the full input count. You can stop much earlier, because a balanced function cannot return the same value on more than half of the inputs." },
      { value: 2 ** n + 1, feedback: "There are only $2^{16}$ different inputs, so this is more queries than there are inputs to ask about. Start from how many identical answers a balanced function can give." },
    ],
  },
  hints: [
    { text: "Picture the unluckiest run: every query returns the same value. How long can that go on if $f$ is balanced?" },
    { text: "A balanced function takes each value on exactly half of the $2^{16}$ inputs, so its identical answers can go on for at most that half." },
    { text: "Work out that half as a number. Then ask what one further query, on a new input, would tell you, and count it in." },
  ],
  solution: {
    steps: [
      { description: "A balanced $f$ takes each value on $2^{15} = 32768$ inputs, so $32768$ identical answers do not yet rule it out. The next query does: either it differs, and $f$ is balanced, or it agrees, and $f$ is constant." },
      { description: "$2^{15} + 1 = 32768 + 1 = 32769$." },
    ],
    finalAnswer: `${value}`,
  },
  explanation: {
    correctIdea: "The classical worst-case bound grows exponentially with n, while the quantum algorithm stays at 1 query for every n.",
    whyCorrect: "One quantum query acts on a superposition of all the inputs, and interference turns the difference between constant and balanced into a difference one measurement can see.",
    whyWrong: ["Using $2^n$ instead of $2^{n-1}+1$ overstates the classical bound; both the halving and the +1 matter to the worst-case count."],
  },
};
