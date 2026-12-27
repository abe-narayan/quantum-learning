import type { NumericProblem } from "@/lib/problems/types";

const n = 4;
const value = 2 * n * n;

export const shellCapacityNEquals4: NumericProblem = {
  meta: {
    slug: "shell-capacity-n-equals-4",
    title: "Maximum Electron Capacity of the n=4 Shell",
    course: "identical-particles",
    lesson: "quantum-mechanics/identical-particles/multi-electron-atoms-introduction",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["shell-filling"],
    prerequisites: ["quantum-mechanics/identical-particles/multi-electron-atoms-introduction"],
  },
  question: {
    type: "numeric",
    prompt: "Using hydrogen's orbital count per shell and the exclusion principle, what is the maximum number of electrons the $n = 4$ shell can hold?",
    inputHint: "as an integer",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.5,
    incorrectFeedback: "If you got 16, you counted the orbitals but forgot that each one holds two electrons of opposite spin. Also check the order of operations: square n first, then multiply by 2.",
    nearMisses: [
      { value: 16, feedback: "16 is $n^{2}$, the orbital count. Each orbital takes two electrons of opposite spin." },
      { value: 64, feedback: "64 is $(2n)^{2}$, doubling before squaring. Square $n$ first, then double." },
      { value: 8, feedback: "8 is 2n. The degeneracy of a shell grows as $n^{2}$, not linearly." },
    ],
  },
  hints: [
    { text: "A shell with principal quantum number $n$ contains $n^{2}$ orbitals, and the exclusion principle lets each orbital hold two electrons of opposite spin." },
    { text: "Count the orbitals for $n = 4$ first, with the square acting on $n$ alone, and then apply the factor of 2 to that count." },
    { text: "If your answer came out as 64, the doubling was pulled inside the square instead of staying outside it." },
  ],
  solution: {
    steps: [
      { description: "The $n = 4$ shell contains $n^{2} = 4^{2} = 16$ orbitals." },
      { description: "Each orbital holds 2 electrons (spin up and spin down), so the capacity is 2×16 = 32." },
    ],
    finalAnswer: "32",
  },
  explanation: {
    correctIdea: "The same count, $n^{2}$ orbitals × 2 for spin, works for any shell.",
    whyCorrect: "The $n = 4$ shell has $1+3+5+7 = 16$ orbitals, one set for each $l$ from 0 to 3. The exclusion principle allows two electrons of opposite spin in each orbital.",
    whyWrong: ["Answering just 16 $(n^{2})$ forgets the factor of 2 from spin, undercounting by exactly half."],
  },
};
