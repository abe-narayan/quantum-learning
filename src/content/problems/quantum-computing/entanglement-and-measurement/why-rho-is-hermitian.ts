import type { ConceptualProblem } from "@/lib/problems/types";

export const whyRhoIsHermitian: ConceptualProblem = {
  meta: {
    slug: "why-rho-is-hermitian",
    title: "Why ρ=|ψ⟩⟨ψ| Is Always Hermitian",
    course: "entanglement-and-measurement",
    lesson: "quantum-computing/entanglement-and-measurement/from-state-vectors-to-density-matrices",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["density-matrix", "hermitian", "proof"],
    prerequisites: ["quantum-computing/entanglement-and-measurement/from-state-vectors-to-density-matrices"],
  },
  question: {
    type: "conceptual",
    prompt: "Explain why $\\rho = |\\psi\\rangle\\langle\\psi|$ is Hermitian $(\\rho^{\\dagger} = \\rho)$ for every normalized state $|\\psi\\rangle$, without picking a specific example.",
    placeholder: "Start from the general rule for |a⟩⟨b|, then set a = b...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["dagger", "conjugate transpose", "conjugate-transpose", "adjoint", "adjont", "hermitian conjugate", "conjugate and transpose", "transposing and conjugating", "conjugating and transposing", "^+", "mirror it and conjugate", "|b><a|", "conjugate a ket"],
        anchors: {
          "^+": "A plus sign in the exponent is how a dagger is typed on a phone.",
        },
        missingFeedback:
          "What reversing an outer product does is described. Name the operation it is reversed under, the one this whole claim is a statement about.",
      },
      {
        phrases: ["reverses","reversing", "swaps the two", "swaps ket and bra", "swapping the ket", "exchanges the two", "flips the order", "flips", "same ket", "same state", "same vector", "identical operator", "gives back the same", "unchanged", "symmetric", "same thing", "same operator", "same matrix", "equal to itself", "its own", "nothing changes", "psi again", "trade places", "identical", "same entry", "returns psi", "both are psi", "same outer product", "reproduces", "not changed", "halves are the same", "a = b", "rho_ij", "where you started", "factor through psi", "swaps psi"],
        missingFeedback:
          "The operation is named. Now apply it to this particular object and say what comes back, given that nothing distinguishes the ket from the bra here.",
      },
    ],
    // The dagger of the projector written as the projector is the proof.
    symbolicProofs: [
      ["dagger=|psi><psi|"],
    ],
    incorrectFeedback: "Try the general rule first: apply the operation to $|a\\rangle\\langle b|$ and see what comes out, then specialize.",
    partialFeedback: "Specialize the general rule to the case $a = b = \\psi$, then compare the result with what you started from.",
    modelAnswers: [
      "Taking the dagger of an outer product reverses it: (|a><b|)-dagger = |b><a|. Here the ket and the bra are built from one state, so reversing gives back the identical operator, which is exactly what rho-dagger = rho means.",
      "The Hermitian conjugate of |psi><psi| swaps the ket and the bra, but both are psi, so nothing changes and you get the same matrix back.",
    ],
  },
  hints: [
    { text: "Start from a general $|a\\rangle\\langle b|$. What is $(|a\\rangle\\langle b|)^{\\dagger}$, according to the rule from the lesson?" },
    { text: "Now set $|a\\rangle = |b\\rangle = |\\psi\\rangle$, as in the definition of $\\rho$." },
    { text: "What does the rule's output become when the two kets coincide?" },
  ],
  solution: {
    steps: [
      { description: "In general, $(|a\\rangle\\langle b|)^\\dagger=|b\\rangle\\langle a|$." },
      { description: "Set $|a\\rangle=|b\\rangle=|\\psi\\rangle$: $\\rho^\\dagger=(|\\psi\\rangle\\langle\\psi|)^\\dagger=|\\psi\\rangle\\langle\\psi|=\\rho$." },
    ],
    finalAnswer: "$\\rho^{\\dagger} = \\rho$ because reversing an outer product built from the same ket on both sides gives back the identical matrix.",
  },
  explanation: {
    correctIdea: "The adjoint $(^{\\dagger})$ of $|a\\rangle\\langle b|$ is $|b\\rangle\\langle a|$; with $a = b = \\psi$ that leaves the operator unchanged.",
    whyCorrect: "This holds for any $|\\psi\\rangle$ at all, with no special property required beyond $\\rho$ being built from a single ket outer-producted with itself.",
    whyWrong: ["Checking Hermiticity on one specific example (like $|0\\rangle$ or $|+\\rangle$) doesn't prove it holds in general."],
  },
};
