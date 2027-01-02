import type { ConceptualProblem } from "@/lib/problems/types";

export const phaseFlipCodeStabilizers: ConceptualProblem = {
  meta: {
    slug: "phase-flip-code-stabilizers",
    title: "The Phase-Flip Code's Stabilizer Generators",
    course: "error-correction-and-fault-tolerance",
    lesson: "quantum-computing/error-correction-and-fault-tolerance/stabilizer-formalism-basics",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["stabilizer-formalism", "phase-flip-code"],
    prerequisites: ["quantum-computing/error-correction-and-fault-tolerance/stabilizer-formalism-basics"],
  },
  question: {
    type: "conceptual",
    prompt: "Using the $HZH = X$ conjugation, state the phase-flip code's stabilizer generators (in terms of $X$ instead of $Z$), starting from the bit-flip code's $Z_0Z_1$, $Z_1Z_2$.",
    placeholder: "Apply the H-conjugation to each stabilizer generator...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      // Subscript forms ("x₀x₁") are deliberately absent: normalization strips
      // them to the two-token phrase "x x", which the *other* generator's
      // subscript form collapses to as well, so either one would satisfy both
      // groups. The ASCII and Pauli-string forms below stay distinct, so a
      // one-generator answer scores partial and only a two-generator answer is
      // correct.
      {
        phrases: ["x0x1", "x_0x_1", "x_0 x_1", "x0 x1", "x⊗x⊗i", "xxi", "x on qubits 0 and 1", "x on 0 and 1", "first and second qubits with x", "first and second with x"],
        missingFeedback:
          "Conjugate the generators one at a time. Write out the first one after the H's have been applied to every qubit.",
      },
      // A bare "x1 x2" is not listed: it is found across "X0X1 and X0X2", which
      // borrows the 1 from the first generator.
      {
        phrases: ["x1x2", "x_1x_2", "second is x1 x2", "x1 x2 and", "i⊗x⊗x", "ixx", "x on qubits 1 and 2", "x on 1 and 2", "second and third with x", "second and third qubits with x"],
        missingFeedback:
          "You have the first generator. Do the same to the other one and write it out, on the same three qubits.",
      },
    ],
    // The two generators joined as a person writes them are the whole answer,
    // with no sentence needed.
    symbolicProofs: [
      ["x0x1 & x1x2"],
      ["x0x1 and x1x2"],
      ["x0x1, x1x2"],
      ["x1x2 and x0x1"],
      ["x0 x1 and x1 x2"],
      ["x0 x1, x1 x2"],
      ["x1 x2 and x0 x1"],
      ["xxi and ixx"],
      ["xxi, ixx"],
      ["ixx and xxi"],
      // A closing "$" becomes a space, hence the space before some commas.
      ["x0x1 , x1x2"],
      ["x1x2, x0x1"],
      ["x1x2 , x0x1"],
      ["x0x1; x1x2"],
      ["xxi , ixx"],
      ["ixx, xxi"],
      ["x⊗x⊗i, i⊗x⊗x"],
    ],
    incorrectFeedback: "Conjugating $Z_0Z_1$ by $H$ on every qubit replaces each $Z$ with $HZH$. What does $HZH$ equal?",
    partialFeedback: "One generator down. Give the second one as well, and write both in the same notation so it is clear which qubits each acts on.",
    modelAnswers: [
      "Conjugating Z0Z1 by H on every qubit turns each Z into an X, so the first generator becomes X0X1, and Z1Z2 becomes X1X2. As Pauli strings that is XXI and IXX.",
      "HZH = X, so applying H to each qubit maps Z0Z1 to X0X1 and Z1Z2 to X1X2. The stabilizer generators are XXI and IXX.",
    ],
  },
  hints: [
    { text: "$HZH = X$: conjugating by $H$ turns $Z$ into $X$." },
    { text: "Conjugating a product $Z_0Z_1$ by H on every qubit conjugates each factor separately. Apply the rule from the first hint to each factor." },
    { text: "Do the same for the second generator." },
  ],
  solution: {
    steps: [
      { description: "$Z_0Z_1$ conjugated by $H^{\\otimes 3}$ becomes $X_0X_1$ (each $Z$ replaced by $HZH = X$)." },
      { description: "$Z_1Z_2$ similarly becomes $X_1X_2$." },
    ],
    finalAnswer: "The phase-flip code's stabilizer generators are X0X1 and X1X2, that is, the Pauli strings XXI and IXX.",
  },
  explanation: {
    correctIdea: "Conjugating by $H$ on every qubit turns each $Z$ into $X$, so $Z_0Z_1$ and $Z_1Z_2$ become $X_0X_1$ and $X_1X_2$.",
    whyCorrect: "Checks built from $X$ anticommute with $Z$ errors, which is why they detect them, by the same logic as in the bit-flip code.",
    whyWrong: ["Keeping the stabilizers as $Z_0Z_1$, $Z_1Z_2$ unchanged ignores that the entire code, including its stabilizers, is conjugated by H."],
  },
};
