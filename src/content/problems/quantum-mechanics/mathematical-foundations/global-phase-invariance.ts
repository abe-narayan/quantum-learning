import type { ConceptualProblem } from "@/lib/problems/types";

export const globalPhaseInvariance: ConceptualProblem = {
  meta: {
    slug: "global-phase-invariance",
    title: "Global Phase and Measurement Probabilities",
    course: "mathematical-foundations",
    lesson: "quantum-mechanics/mathematical-foundations/probability-and-quantum-states",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["born-rule", "global-phase"],
    prerequisites: ["quantum-mechanics/mathematical-foundations/probability-and-quantum-states"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Explain why multiplying a quantum state $|\\psi\\rangle$ by an overall phase $e^{i\\alpha}$ does not change any measurement probability.",
    placeholder: "Explain in a sentence or two...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["modulus squared", "magnitude squared", "absolute value squared", "squared magnitude", "squared modulus", "square of the modulus", "square of the magnitude", "amplitude squared", "squared amplitude", "squared absolute value", "square of the absolute value", "norm squared", "squared norm", "born rule", "modulous squared", "mod squared", "length squared", "size squared", "square the magnitude", "squaring the magnitude", "how long the arrow is", "born probabilities", "overlap|^2", "only the length", "only on the length", "only the size", "only on the size", "how big the overlap", "density matrix", ">|²"],
        anchors: { ">|²": "the squared overlap as written" },
        missingFeedback:
          "Say what a measurement probability is actually computed from. The answer turns entirely on what operation stands between an amplitude and a probability.",
      },
      {
        phrases: ["modulus 1", "magnitude 1", "modulus of 1", "cancel", "goes away", "unit circle", "only rotates", "does not change its length", "doesnt change its length", "doesn't affect the magnitude", "unit modulus", "unit magnitude", "absolute value 1", "absolute value one", "magnitude one", "modulus one", "norm 1", "multiplied by its conjugate", "times its conjugate", "drops out", "disappears", "has size 1", "has size one", "of size 1", "of size one", "size of 1", "size of one", "phase has length 1", "phase has length one", "factor has length 1", "factor has length one", "|=1", "|e^{i\\alpha}| equals 1","phase factors out", "rotating an amplitude", "spinning an arrow", "unimodular", "conjugate which cancel", "length 1", "size 1", "size is 1", "magnitude is 1", "modulus is 1", "same length", "same size", "by its conjugate", "complex conjugate", "only rotate", "just rotates", "only turns", "just turns", "multiply to 1", "product is one"],
        anchors: { "|=1": "the size of the phase factor as written" },
        missingFeedback:
          "You have the operation. Now say what size the added factor has, and what that operation does to it.",
      },
    ],
    // The chains that show the phase leaving the squared magnitude. Each part is
    // a run of the chain itself, so a sentence that only names both ends of it
    // does not count.
    symbolicProofs: [
      ["|e^{i\\alpha}|^2|<", ">|^2=|<"],
      ["|e^{i\\alpha}|^2 |<", ">|^2=|<"],
      ["|e^{i\\alpha}|^2=1", ">|^2=|<"],
      ["|e^{i\\alpha}|=1", ">|^2=|<"],
      ["|e^(ia)|^2 |<", ">|^2 = |<"],
      ["|e^{i\\alpha}c|^2=|c|^2"],
      ["|e^{i\\alpha} c|^2=|c|^2"],
      ["|e^{i\\alpha}|^2|c|^2=|c|^2"],
      ["|e^{i\\alpha}|^2 |c|^2=|c|^2"],
      ["|e^{ia}|^2|<", ">|^2=|<"],
      ["|e^{ia}|^2 |<", ">|^2=|<"],
      ["|e^{ia}|^2=1", ">|^2 is unchanged"],
      ["|e^{i\\alpha}|^2=1", ">|^2 is unchanged"],
    ],
    incorrectFeedback:
      "Calling the phase 'unphysical' or 'a convention' states the conclusion without showing it. Show it in two steps: write the formula a probability is computed from, then track what the factor $e^{i\\alpha}$ does to each ingredient of that formula.",
    partialFeedback: "One half is there. The other half is a single number: work out what $|e^{i\\alpha}|$ equals, and then what happens to it under the operation the formula applies.",
    modelAnswers: [
      "Probabilities come from the modulus squared of an amplitude, and the added factor has modulus 1 for any real alpha. So it cancels out when you take the squared modulus, leaving every probability exactly as it was.",
      "The Born rule uses the squared magnitude, and multiplying by something of unit modulus doesn't affect the magnitude at all. The phase cancels against its own conjugate, so nothing observable changes.",
      "P = |⟨x|e^{iα}ψ⟩|² = |e^{iα}|²|⟨x|ψ⟩|² = |⟨x|ψ⟩|²",
      "|e^{iα}c|² = |c|²",
    ],
  },
  hints: [
    { text: "Write down the formula that turns a state and a measurement outcome into a probability. It is the only such formula in the course." },
    { text: "Substituting $e^{i\\alpha}|\\psi\\rangle$ pulls the same factor out of every inner product in that formula. Do the substitution and see where the factor ends up." },
    { text: "The factor is now sitting inside the operation the formula applies at the end. Evaluate what that operation does to a number of unit length." },
  ],
  solution: {
    steps: [
      {
        description: "Every overlap picks up the same phase factor.",
        latex: "\\langle e_i|e^{i\\alpha}\\psi\\rangle = e^{i\\alpha}\\langle e_i|\\psi\\rangle",
      },
      {
        description: "Squaring the magnitude removes the phase entirely, since $|e^{i\\alpha}|=1$.",
        latex: "\\begin{aligned} P(\\lambda_i) &= |e^{i\\alpha}\\langle e_i|\\psi\\rangle|^2 \\\\ &= |e^{i\\alpha}|^2|\\langle e_i|\\psi\\rangle|^2 \\\\ &= |\\langle e_i|\\psi\\rangle|^2 \\end{aligned}",
      },
    ],
    finalAnswer: "Each probability is a modulus squared, and $|e^{i\\alpha}|=1$ for any real $\\alpha$, so every probability is unchanged.",
  },
  explanation: {
    correctIdea: "Global phase is invisible to the Born rule because probabilities depend only on squared magnitudes.",
    whyCorrect: "The phase factor's own modulus is 1, so it contributes nothing when squared.",
    whyWrong: [
      "Confusing global phase (an overall factor on the whole state) with relative phase (a difference between terms in a superposition). Only the latter is physically meaningful.",
    ],
  },
};
