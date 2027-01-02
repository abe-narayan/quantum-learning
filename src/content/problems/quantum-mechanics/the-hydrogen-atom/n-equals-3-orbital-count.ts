import type { NumericProblem } from "@/lib/problems/types";

const n = 3;
let value = 0;
for (let l = 0; l < n; l++) {
  value += 2 * l + 1;
}

export const nEquals3OrbitalCount: NumericProblem = {
  meta: {
    slug: "n-equals-3-orbital-count",
    title: "How Many Distinct Orbitals Share n=3?",
    course: "the-hydrogen-atom",
    lesson: "quantum-mechanics/the-hydrogen-atom/orbitals-and-quantum-numbers",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["orbitals", "quantum-numbers"],
    prerequisites: ["quantum-mechanics/the-hydrogen-atom/orbitals-and-quantum-numbers"],
  },
  question: {
    type: "numeric",
    prompt: "Counting every distinct ($l$,$m$) combination for $n = 3$ (3s + 3p + 3d), how many total orbitals share the $n = 3$ energy level?",
    inputHint: "as an integer",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0,
    incorrectFeedback: "Take $2l+1$ for $l = 0$ (3s), $l = 1$ (3p) and $l = 2$ (3d), and add the three.",
    nearMisses: [
      { value: 3, feedback: "3 counts the subshells s, p and d. Each holds 2l+1 orbitals, so the total runs higher." },
      { value: 5, feedback: "5 counts the 3d orbitals alone. The 3s and 3p orbitals share the same $n = 3$ energy." },
      { value: 18, feedback: "18 doubles the orbital count for spin. The question asks for orbitals, not electron capacity." },
    ],
  },
  hints: [
    { text: "For each of 3s, 3p and 3d, what is $l$, and which values can $m$ take, from $-l$ to $l$?" },
    { text: "Each allowed value of $m$ is one orbital. Count them for each of the three values of $l$, then add the counts." },
  ],
  solution: {
    steps: [
      { description: "3s $(l = 0)$: 1 orbital." },
      { description: "3p $(l = 1)$: 3 orbitals." },
      { description: "3d $(l = 2)$: 5 orbitals." },
      { description: "Total: $1+3+5 = 9 = n^{2}$." },
    ],
    finalAnswer: "9",
  },
  explanation: {
    correctIdea: "The $n = 3$ shell has $1+3+5 = 9$ orbitals, which is $n^{2}$.",
    whyCorrect: "$1+3+5 = 9 = 3^{2}$, consistent with the general $n^{2}$ formula.",
    whyWrong: ["Counting only the three subshells s, p and d misses that the subshell with quantum number $l$ holds $2l+1$ orbitals."],
  },
};
