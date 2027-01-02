import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const singletMatchesBellState: MultipleChoiceProblem = {
  meta: {
    slug: "singlet-matches-bell-state",
    title: "Which Bell State Is the Spin Singlet?",
    course: "angular-momentum-and-spin",
    lesson: "quantum-mechanics/angular-momentum-and-spin/addition-of-angular-momentum",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["addition-of-angular-momentum", "bell-states"],
    prerequisites: ["quantum-mechanics/angular-momentum-and-spin/addition-of-angular-momentum"],
  },
  question: {
    type: "multiple-choice",
    prompt: "The singlet $|0,0\\rangle = (|\\uparrow\\downarrow\\rangle -|\\downarrow\\uparrow\\rangle)/\\sqrt{2}$ is identical to which Bell state from Quantum Gates & Circuits?",
    options: [
      { id: "a", text: "$|\\Psi^{-}\\rangle = (|01\\rangle -|10\\rangle)/\\sqrt{2}$" },
      { id: "b", text: "$|\\Psi^{+}\\rangle = (|01\\rangle +|10\\rangle)/\\sqrt{2}$" },
      { id: "c", text: "$|\\Phi^{+}\\rangle = (|00\\rangle +|11\\rangle)/\\sqrt{2}$" },
      { id: "d", text: "$|\\Phi^{-}\\rangle = (|00\\rangle -|11\\rangle)/\\sqrt{2}$" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "$|\\Psi^{+}\\rangle$ matches the triplet's $m = 0$ state (the + sign), not the singlet (the − sign).",
      c: "$|\\Phi^{+}\\rangle$ involves $|00\\rangle$ and $|11\\rangle$, but the singlet involves $|01\\rangle$ and $|10\\rangle$ (that is, ↑↓ and ↓↑). The basis terms are different.",
      d: "$|\\Phi^{-}\\rangle$ does have a minus sign, but it is built from $|00\\rangle$ and $|11\\rangle$. The singlet involves $|01\\rangle$ and $|10\\rangle$.",
    },
    defaultIncorrectFeedback: "Match the singlet's exact amplitude pattern (which basis terms, and which relative sign) against each Bell state directly.",
  },
  hints: [
    { text: "The singlet uses $|\\uparrow\\downarrow\\rangle$ and $|\\downarrow\\uparrow\\rangle$, matching $|01\\rangle$ and $|10\\rangle$ under the ↑↔0, ↓↔1 correspondence." },
    { text: "The singlet has a minus sign between the two terms." },
    { text: "Only one of the four options has both of those features at once: those two basis terms, and that sign between them." },
  ],
  solution: {
    steps: [{ description: "Matching basis terms (01,10) and relative sign (−) identifies the singlet exactly as $|\\Psi^{-}\\rangle$." }],
    finalAnswer: "$|\\Psi^{-}\\rangle$",
  },
  explanation: {
    correctIdea: "With spin up written as 0 and spin down as 1, the singlet is Ψ⁻: total spin zero, and the two spins come out opposite when both are measured along the same axis, whichever axis that is.",
    whyCorrect: "Relabel the spin arrows as computational basis states and the singlet's coefficients are already the Bell state's: an equal superposition of the two anti-aligned terms with a relative minus sign. The anti-aligned terms rule out $|\\Phi^{+}\\rangle$ and $|\\Phi^{-}\\rangle$, and the minus sign rules out $|\\Psi^{+}\\rangle$.",
    whyWrong: [
      { optionId: "b", text: "$|\\Psi^{+}\\rangle$ carries the plus sign, matching the triplet's $m = 0$ state rather than the singlet." },
      { optionId: "c", text: "$|\\Phi^{+}\\rangle$ is built from $|00\\rangle$ and $|11\\rangle$, but the singlet uses $|01\\rangle$ and $|10\\rangle$." },
      { optionId: "d", text: "$|\\Phi^{-}\\rangle$ has the same wrong basis terms as $|\\Phi^{+}\\rangle$, sign notwithstanding." },
    ],
  },
};
