import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const sameOrbitalOppositeSpinAllowed: MultipleChoiceProblem = {
  meta: {
    slug: "same-orbital-opposite-spin-allowed",
    title: "Which Electron Pairs Violate Exclusion?",
    course: "identical-particles",
    lesson: "quantum-mechanics/identical-particles/the-pauli-exclusion-principle",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["pauli-exclusion"],
    prerequisites: ["quantum-mechanics/identical-particles/the-pauli-exclusion-principle"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Which of these two-electron configurations violates the Pauli exclusion principle?",
    options: [
      { id: "a", text: "Both electrons in the 1s orbital, both spin-up" },
      { id: "b", text: "Both electrons in the 1s orbital, one spin-up and one spin-down" },
      { id: "c", text: "One electron in 1s, one electron in 2s (any spins)" },
      { id: "d", text: "One electron in 2s, one electron in 2p (any spins)" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "This is allowed: the spatial orbital is the same, but the different spin makes these two different complete single-particle states.",
      c: "Different spatial orbitals (1s versus 2s) already make these different single-particle states, whatever the spins, so this is always allowed.",
      d: "Different spatial orbitals again (2s versus 2p), so these are different single-particle states and the configuration is allowed.",
    },
    defaultIncorrectFeedback: "Exclusion forbids two electrons sharing the exact same complete single-particle state: same spatial orbital and same spin.",
  },
  hints: [
    { text: "Exclusion is violated only when both the spatial orbital and the spin are identical." },
    { text: "For each option, write each electron as a pair (orbital, spin). In which option are the two pairs forced to be the same?" },
  ],
  solution: {
    steps: [{ description: "Only the both-in-1s, both-spin-up configuration puts two electrons in the identical complete single-particle state (same orbital, same spin). For single-particle states $a$ and $b$, the antisymmetric two-electron state is proportional to $|a\\rangle|b\\rangle - |b\\rangle|a\\rangle$, which is the zero vector when $a = b$." }],
    finalAnswer: "Both electrons in 1s, both spin-up",
  },
  explanation: {
    correctIdea: "A complete single-particle state includes spin, so two electrons in one orbital with opposite spins are in different states.",
    whyCorrect: "Both electrons are in the same single-particle state, (1s, spin-up), and the antisymmetric combination of a state with itself is zero.",
    whyWrong: [
      { optionId: "b", text: "Same spatial orbital, but opposite spins make these two different complete single-particle states, so this is allowed." },
      { optionId: "c", text: "Different spatial orbitals (1s versus 2s) already make these different single-particle states, whatever the spins." },
      { optionId: "d", text: "Different spatial orbitals again (2s versus 2p), so this is allowed too." },
    ],
  },
};
