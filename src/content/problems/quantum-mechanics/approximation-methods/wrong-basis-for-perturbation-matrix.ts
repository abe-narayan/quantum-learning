import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const wrongBasisForPerturbationMatrix: MultipleChoiceProblem = {
  meta: {
    slug: "wrong-basis-for-perturbation-matrix",
    title: "Which Basis Must H′ Be Expressed In?",
    course: "approximation-methods",
    lesson: "quantum-mechanics/approximation-methods/time-independent-perturbation-theory",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "multiple-choice",
    tags: ["perturbation-theory"],
    prerequisites: ["quantum-mechanics/approximation-methods/time-independent-perturbation-theory"],
  },
  question: {
    type: "multiple-choice",
    prompt: "The formulas $E_n^{(1)}=H'_{nn}$ and $E_n^{(2)}=\\sum_{m\\neq n}|H'_{mn}|^2/(E_n^{(0)}-E_m^{(0)})$ require H' to be written as a matrix in which basis?",
    options: [
      { id: "a", text: "$H_{0}$'s own eigenbasis, {$|n^{(0)}\\rangle$}" },
      { id: "b", text: "The position basis, regardless of what $H_{0}$ is" },
      { id: "c", text: "Any orthonormal basis; the choice does not matter" },
      { id: "d", text: "$H'$'s own eigenbasis" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "The position basis is relevant only if $H_{0}$ itself happens to be diagonal there. For the harmonic oscillator's $H_{0}$, the natural basis is the number (Fock) basis, not position.",
      c: "The formulas' $E_n^{(0)}$ terms reference $H_{0}$'s eigenvalues at labeled states $n$, which makes sense only if the matrix indices $n$,$m$ label $H_{0}$'s eigenstates.",
      d: "The denominators use $E_{n}^{(0)}$, the eigenvalues of $H_{0}$. Eigenstates of $H'$ are in general not eigenstates of $H_{0}$, so they have no $E_{n}^{(0)}$ to pair with.",
    },
    defaultIncorrectFeedback: "The indices $n$, $m$ in every formula label $H_{0}$'s eigenstates, so H' must be expressed as a matrix in that same basis.",
  },
  hints: [
    { text: "The formulas reference $E_n^{(0)}$ and $E_m^{(0)}$, which are $H_{0}$'s eigenvalues at states labeled $n$, $m$." },
    { text: "In $H'_{mn}$ and in $E_n^{(0)}-E_m^{(0)}$, must the labels $m$ and $n$ pick out the same states? Decide what that forces on the basis." },
    { text: "Test it on an oscillator with an $x^{4}$ perturbation: to which states do the unperturbed energies $(n+\\tfrac12)\\hbar\\omega$ belong?" },
  ],
  solution: {
    steps: [{ description: "The indices $n$ and $m$ in $H'_{mn}$ are the same labels that appear in $E_n^{(0)}$ and $E_m^{(0)}$, and those are $H_{0}$'s eigenvalues. For the two to refer to the same states, H' must be written in $H_{0}$'s own eigenbasis." }],
    finalAnswer: "$H_{0}$'s own eigenbasis, {$|n^{(0)}\\rangle$}, since the same indices label the unperturbed energies in the denominators.",
  },
  explanation: {
    correctIdea: "The matrix indices and the energy labels in the denominators are the same indices, which pins the basis down: it has to be the one that diagonalizes $H_{0}$.",
    whyCorrect: "The denominators are differences of unperturbed energies labeled by the same indices $m$ and $n$ that index the matrix elements. That forces the two labels to mean the same thing, which is only true in the basis that diagonalizes $H_{0}$.",
    whyWrong: [
      { optionId: "b", text: "Fixes a basis in advance. Position is right only when $H_{0}$ happens to be diagonal there, which the harmonic oscillator's $H_{0}$ is not." },
      { optionId: "c", text: "Drops the coupling between the matrix indices and the energy labels. Change basis and $E_n^{(0)}$ no longer refers to the state $H'_{mn}$ is indexed by." },
      { optionId: "d", text: "Diagonalizes the wrong operator. Eigenstates of $H'$ are in general not eigenstates of $H_{0}$, so the energies $E_{n}^{(0)}$ in the formulas would not belong to them." },
    ],
  },
};
