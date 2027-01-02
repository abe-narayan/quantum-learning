import type { ConceptualProblem } from "@/lib/problems/types";

export const provingTheVariationalTheorem: ConceptualProblem = {
  meta: {
    slug: "proving-the-variational-theorem",
    title: "Proving ⟨H⟩ ≥ E₀ for Any Normalized State",
    course: "approximation-methods",
    lesson: "quantum-mechanics/approximation-methods/the-variational-method",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["variational-method", "conceptual"],
    prerequisites: ["quantum-mechanics/approximation-methods/the-variational-method"],
  },
  question: {
    type: "conceptual",
    prompt: "Assume $H$ has a discrete spectrum and a ground energy $E_0$. Sketch the proof that $\\langle\\psi_{\\text{trial}}|H|\\psi_{\\text{trial}}\\rangle\\geq E_0$ for any normalized $\\psi_{\\text{trial}}$, using $H$’s own (unknown) true eigenbasis.",
    placeholder: "Write the argument step by step...",
  },
  answer: {
    type: "conceptual",
    // "Expectation value" is in the prompt, so it must not read as "average".
    asWritten: ["average"],
    requiredConceptGroups: [
      {
        phrases: ["expand", "expansion", "eigenbasis", "eigenstate basis", "energy eigenstates", "expansion coefficients", "|c_n|^2E_n", "eigenstates", "eigenstats", "eigen basis", "sum c_n", "combo of true states", "combination of energy", "superposition of energy", "mix of the", "in eigenvectors", "energy states", "energy basis", "spectral theorem", "spectral decomposition", "decompos", "eigenfunctions", "eigenvectors"],
        missingFeedback:
          "You cannot work with the trial state as it stands. Say which set of states you write it as a combination of, even though you do not know them explicitly.",
      },
      {
        phrases: ["at least e0", "every en is at least", "each en is at least", "greater than or equal", "at least e_0", "no smaller than", "lowest eigenvalue", "smallest eigenvalue", "ground energy is the smallest", "every e_n is at least", "none of them is below", "E_n≥E_0", "lowest energy", "smallest energy", "cant be below", "cannot be below", "not below", "below the lowest", "at least the ground", "energies are at least", "e0 is smallest", "e0 is the smallest", "only makes it smaller", "replace every en by e0", "non negative eigenvalues", "en-e0) >= 0", ">= E0", "smallest one", "bounded below by", "or higher", "above E0", "above or equal", "E0 or above", "E0 or higher", "bigger than E0", "bounded below", "the least one", "numbers bigger"],
        anchors: { ">= E0": "The bound typed in symbols is the comparison being tested." },
        missingFeedback:
          "You have the weighted sum. Now use the one thing you know about the ground energy, and say how each energy in the sum compares with it.",
      },
      // Bare "sum of" matched any sentence containing "sum of the ..."; the
      // group is about Σ|c_n|²=1 specifically, so every phrase names what sums.
      {
        phrases: ["sum of the squared", "sum of |c", "coefficients sum", "normalization", "normalised", "sums to 1", "sums to one", "sum to 1", "sum to one", "add to 1", "add to one", "add up to 1", "add up to one", "squared coefficients sum", "total weight is 1", "probabilities total", "weighted average", "|c_n|^2=1", "psi is normalized", "average with", "average of", "|cn|^2 = E0", "probabilities give 1", "probabilities add", "weights total", "summing to 1", "total one", "convex combination", "average", "mean value", "first moment", "probs add", "all probabilities", "sum p_n"],
        missingFeedback:
          "You have the inequality on each level. Now say what the weights add up to, and why that is what turns the bound into exactly $E_0$.",
      },
    ],
    // The operator route: H - E_0 has no negative eigenvalue, so no state can average below zero.
    symbolicProofs: [["h-e", "positive semidefinite"], ["h-e", "no negative eigenvalues"]],
    incorrectFeedback: "Asserting the inequality or appealing to 'the ground state is lowest' is not a calculation. Three ingredients have to appear and be used: a way of writing an arbitrary trial state in terms of $H$’s own true eigenstates, a fact about how $E_0$ compares with the rest of the spectrum, and the constraint that the trial state is of unit length.",
    partialFeedback: "Some of the argument is there. Check it has all three moving parts: the change of basis, the comparison of $E_0$ with each $E_n$, and the length constraint on the trial state. Name whichever you left out.",
    modelAnswers: [
      "Expand the trial state in H's own eigenbasis: psi = sum c_n |n>. Then the expectation value is sum |c_n|^2 E_n. Every E_n is at least E_0 because E_0 is the lowest eigenvalue, and the squared coefficients sum to 1 by normalization, so the whole thing is greater than or equal to E_0.",
      "Write the trial function as an expansion over the energy eigenstates. The expectation value becomes a weighted average of the eigenvalues with weights that add up to 1. Since none of them is below the smallest eigenvalue, the average is no smaller than E_0.",
    ],
  },
  hints: [
    { text: "You do not need to know what $H$’s true eigenvectors are, only that a complete set of them exists. Use that to rewrite the trial state." },
    { text: "Act with $H$ on the rewritten state, then take the inner product of the result with the rewritten state. Orthogonality kills every cross term; write down what survives." },
    { text: "You now have a weighted average of the $E_n$. Ask what the smallest weight-bearing value in that average could be, and what the weights add up to." },
  ],
  solution: {
    steps: [
      { description: "Expand $\\psi_{\\text{trial}}=\\sum_n c_n|n\\rangle$ in $H$’s own true (unknown) eigenbasis, with $\\sum_n|c_n|^2=1$ by normalization." },
      { description: "$\\langle\\psi_{\\text{trial}}|H|\\psi_{\\text{trial}}\\rangle=\\sum_n|c_n|^2E_n$, using $H|n\\rangle=E_n|n\\rangle$ and orthogonality of distinct $|n\\rangle$." },
      { description: "Since $E_0$ is by definition the smallest eigenvalue, $E_n\\geq E_0$ for every $n$, so $\\sum|c_n|^2E_n\\geq\\sum|c_n|^2E_0=E_0$." },
      { description: "Therefore $\\langle\\psi_{\\text{trial}}|H|\\psi_{\\text{trial}}\\rangle\\geq E_0$, for any normalized $\\psi_{\\text{trial}}$." },
    ],
    finalAnswer: "$\\langle H\\rangle=\\sum|c_n|^2E_n\\geq\\sum|c_n|^2E_0=E_0$, using $E_n\\geq E_0$ for all $n$ and $\\sum|c_n|^2=1$.",
  },
  explanation: {
    correctIdea: "The proof needs no knowledge of what the true eigenstates are. It uses only that they exist and that $E_0$ is the smallest eigenvalue, by definition.",
    whyWrong: ["Arguing from a specific trial family, such as the Gaussian, rather than a general expansion does not establish the theorem for all possible trial states."],
  },
};
