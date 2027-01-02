import type { NumericProblem } from "@/lib/problems/types";

const n = 2;
let value = 0;
for (let l = 0; l < n; l++) {
  value += 2 * l + 1;
}

export const nEquals2TotalDegeneracy: NumericProblem = {
  meta: {
    slug: "n-equals-2-total-degeneracy",
    title: "Total Degeneracy of the n=2 Level",
    course: "the-hydrogen-atom",
    lesson: "quantum-mechanics/the-hydrogen-atom/hydrogen-energy-levels",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["energy-levels", "degeneracy"],
    prerequisites: ["quantum-mechanics/the-hydrogen-atom/hydrogen-energy-levels"],
  },
  question: {
    type: "numeric",
    prompt: "For $n = 2$, $l$ ranges over 0 and 1 $(l < n)$. Summing 2l+1 over each allowed $l$, what is the total degeneracy of the $n = 2$ energy level (ignoring spin)?",
    inputHint: "as an integer",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0,
    incorrectFeedback: "Work out $2l+1$ for $l = 0$ (the 2s level) and for $l = 1$ (the 2p level, one state for each allowed $m$), then add the two counts.",
    nearMisses: [
      { value: 3, feedback: "3 counts the 2p states only. The 2s state shares the same energy and has to be included." },
      { value: 2, feedback: "2 counts the allowed l values. Each l carries 2l+1 states of its own, so the sum is larger." },
      { value: 8, feedback: "8 includes the factor of 2 from spin. The prompt asks for the degeneracy ignoring spin." },
    ],
  },
  hints: [
    { text: "For one value of $l$, the magnetic number $m$ runs from $-l$ to $l$ in whole steps. Each allowed $m$ is a separate state." },
    { text: "Put $l = 0$ and then $l = 1$ into $2l+1$ to get the number of states for each." },
    { text: "Add the two counts: every state with $n = 2$ has the same energy here, whichever its $l$. Leave spin out." },
  ],
  solution: {
    steps: [
      { description: "$l = 0$ (2s): 2(0)+1=1 state." },
      { description: "$l = 1$ (2p): 2(1)+1=3 states $(m = -1,0,1)$." },
      { description: "Total: 1+3=4, matching the general formula $n^{2} = 2^{2} = 4$." },
    ],
    finalAnswer: "4",
  },
  explanation: {
    correctIdea: "The $n = 2$ level holds one $2s$ state and three $2p$ states, four in all, which is $n^{2}$.",
    whyCorrect: "1 (2s) + 3 $(2p) = 4 = 2^{2}$, matching the stated $n^{2}$ rule.",
    whyWrong: ["Counting only the $l = 1$ states (3) or only $l = 0$ (1) misses that the level's degeneracy sums over every allowed $l$, not just one."],
  },
};
