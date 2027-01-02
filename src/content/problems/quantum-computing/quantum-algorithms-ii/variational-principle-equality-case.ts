import type { ConceptualProblem } from "@/lib/problems/types";

export const variationalPrincipleEqualityCase: ConceptualProblem = {
  meta: {
    slug: "variational-principle-equality-case",
    title: "When Does ⟨ψ|H|ψ⟩ Exactly Equal E₀?",
    course: "quantum-algorithms-ii",
    lesson: "quantum-computing/quantum-algorithms-ii/the-variational-principle-and-ansatz-circuits",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["vqe", "variational-principle"],
    prerequisites: ["quantum-computing/quantum-algorithms-ii/the-variational-principle-and-ansatz-circuits"],
  },
  question: {
    type: "conceptual",
    prompt: "Using the eigenbasis expansion $\\langle\\psi|H|\\psi\\rangle=\\sum_i|c_i|^2E_i$, prove that equality ($\\langle\\psi|H|\\psi\\rangle=E_0$ exactly) holds if and only if $|\\psi\\rangle$ is $|\\phi_0\\rangle$ up to a global phase (assuming no degeneracy at $E_0$).",
    placeholder: "Consider what happens to the sum if any cᵢ for i≠0 is nonzero...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["strictly greater", "e_i > e_0", "any nonzero", "increases the sum", "raises the sum", "pushes the sum", "strictly above", "strictly larger", "greater than", "bigger than", "larger than", "higher than", "raises", "pushes up", "pushes it up", "above e0", "above e_0", "is higher", "are higher", "smallest", "term is positive", "terms are positive", "positive or zero", "weighted average", "average can only", "only average to the minimum", "total goes up", "bigger one", "others are bigger", "e_i - e_0", "e_i - e0", "e_i>e0", "ei>e0", "nonnegative", "gaps", "energy is more", "convex combination", "average equals", "attains the minimum"],
        missingFeedback:
          "Suppose some coefficient other than $c_0$ is not zero. Say what that particular term contributes to the weighted sum, compared with what the ground term contributes.",
      },
      {
        phrases: ["all weight on","all the weight", "c_0=1", "c0=1", "pure ground state", "entirely the ground", "exactly the ground", "no weight on","every other coefficient", "must be 0", "must be zero", "must be phi0", "rest are zero", "rest are 0", "others are zero", "others are 0", "all the rest", "all other c", "only c0", "only c_0", "only equals", "everything is at", "otherwise some weight", "on the bottom", "nothing in the others", "vanish", "c_i = 0", "ci = 0", "all c_i zero", "concentrated on", "all its weight", "zero iff", "support", "is the minimum", "it is not equal", "cannot be equal"],
        missingFeedback:
          "You have shown that excited weight pushes the value up. Now state the equality case itself: what must be true of every coefficient for the two sides to agree exactly?",
      },
    ],
    incorrectFeedback: "Proving the inequality again does not establish its equality case. Take a state with some weight somewhere other than the lowest level and show the sum cannot land on $E_0$; then check the converse direction separately.",
    partialFeedback: "You have one direction. Supply the other: show that putting weight anywhere but the lowest level pushes the average up, which leaves equality no room.",
    modelAnswers: [
      "Write the expectation as a weighted average of the eigenvalues. Every E_i above the ground level is strictly greater than E_0, so any nonzero c_i raises the sum strictly above E_0. Equality therefore holds only when all the weight sits on the ground state, that is |c_0|=1 and every other coefficient zero.",
      "Since the excited levels are strictly larger than E_0, putting any weight there pushes the sum up. So you get E_0 exactly if and only if the state is entirely the ground eigenstate, with no weight on anything else.",
    ],
  },
  hints: [
    { text: "Write the expansion out with its two facts: the weighted sum, and the fact that the weights add to 1." },
    { text: "Suppose one weight above the lowest level fails to vanish. Compare that term with what the same weight would contribute sitting on the lowest level instead." },
    { text: "Add the comparison up over every term and see whether the total can still equal the lowest level. Then check the reverse: what does the state look like if it does?" },
  ],
  solution: {
    steps: [
      { description: "If $|\\psi\\rangle$ is $|\\varphi_0\\rangle$ up to a global phase, $|c_0| = 1$ and every other $c_i = 0$, giving $\\langle\\psi|H|\\psi\\rangle = E_0$ directly." },
      { description: "If any $c_i \\ne 0$ for $i \\ne 0$ (with $E_i > E_0$ strictly, no degeneracy), that term contributes $|c_i|^2E_i$, strictly more than $|c_i|^2E_0$ would." },
      { description: "Summing, the total is then strictly greater than $E_0\\cdot(\\sum_i|c_i|^2) = E_0\\cdot 1 = E_0$." },
    ],
    finalAnswer: "Equality holds when all the weight sits on $|\\varphi_0\\rangle$ ($|c_0| = 1$, every other $c_i = 0$), that is, when $|\\psi\\rangle$ is $|\\varphi_0\\rangle$ up to a global phase. Any nonzero weight elsewhere raises the expectation value strictly above $E_0$.",
  },
  explanation: {
    correctIdea: "The inequality in the variational principle's proof is strict unless the state is entirely the ground eigenstate.",
    whyCorrect: "This precisely explains why VQE's optimizer is actually looking for something specific (the ground state itself), not just 'a low-ish energy.'",
    whyWrong: ["Without the no-degeneracy assumption, a state could be any superposition within the degenerate ground-energy eigenspace and still achieve equality. That is the one caveat to an otherwise clean result."],
  },
};
