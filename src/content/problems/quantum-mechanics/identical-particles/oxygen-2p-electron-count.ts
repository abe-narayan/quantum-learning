import type { NumericProblem } from "@/lib/problems/types";

const totalElectrons = 8;
const oneS = 2;
const twoS = 2;
const value = totalElectrons - oneS - twoS;

export const oxygen2pElectronCount: NumericProblem = {
  meta: {
    slug: "oxygen-2p-electron-count",
    title: "How Many 2p Electrons Does Oxygen Have?",
    course: "identical-particles",
    lesson: "quantum-mechanics/identical-particles/multi-electron-atoms-introduction",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["shell-filling"],
    prerequisites: ["quantum-mechanics/identical-particles/multi-electron-atoms-introduction"],
  },
  question: {
    type: "numeric",
    prompt: "Oxygen has 8 electrons. Filling 1s (capacity 2) and 2s (capacity 2) first, how many electrons are left over for the 2p subshell?",
    inputHint: "as an integer",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0,
    incorrectFeedback: "8 total, minus 2 (1s) minus 2 (2s), leaves the 2p count.",
    nearMisses: [
      { value: 6, feedback: "6 is what remains after removing only one of the two filled subshells, and it is also the full capacity of 2p. Both 1s and 2s have to be removed before counting what 2p gets." },
      { value: 2, feedback: "2 is the capacity of 1s, and also of 2s, taken alone. Both are full, so 2p receives what is left of the eight after removing both." },
    ],
  },
  hints: [
    { text: "Electrons go into the lowest subshells first, so work out how many are already used by the time 2p starts to fill." },
    { text: "Add the capacities of the two subshells that fill before 2p. The prompt gives both." },
    { text: "Subtract that sum from oxygen's total number of electrons. Whatever remains goes into 2p." },
  ],
  solution: {
    steps: [
      { description: "1s: 2 electrons." },
      { description: "2s: 2 more electrons (4 total so far)." },
      { description: "Remaining: 8-4=4 electrons go into 2p." },
    ],
    finalAnswer: "4 (configuration $1s^{2}2s^{2}2p^{4}$, matching oxygen's known configuration)",
  },
  explanation: {
    correctIdea: "Oxygen's eight electrons fill $1s$ and $2s$ with two each, which leaves four for $2p$.",
    whyCorrect: "$1s^{2}2s^{2}2p^{4}$ is oxygen's standard electron configuration, reproduced here purely from the fill-lowest-shells-first method.",
    whyWrong: ["Forgetting that 1s and 2s are already full before 2p starts filling would misallocate the remaining electron count."],
  },
};
