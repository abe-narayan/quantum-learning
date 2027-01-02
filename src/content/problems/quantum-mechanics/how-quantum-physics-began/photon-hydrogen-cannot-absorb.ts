import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const photonHydrogenCannotAbsorb: MultipleChoiceProblem = {
  meta: {
    slug: "photon-hydrogen-cannot-absorb",
    title: "Which Photon Does the Atom Leave Alone?",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/atomic-spectra-and-the-bohr-model",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["bohr-model", "absorption-spectrum"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/atomic-spectra-and-the-bohr-model"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "A hydrogen atom is in the level $n = 2$. Photons of four different energies arrive, one at a time, each at an atom in this level. One of them cannot be absorbed. Which one? The levels are $E_2 = -3.40$ eV, $E_3 = -1.51$ eV, $E_4 = -0.85$ eV and $E_5 = -0.54$ eV.",
    options: [
      { id: "a", text: "The photon of 1.89 eV" },
      { id: "b", text: "The photon of 5.00 eV" },
      { id: "c", text: "The photon of 2.20 eV" },
      { id: "d", text: "The photon of 2.55 eV" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "c",
    optionFeedback: {
      a: "Add 1.89 eV to the energy of the level $n = 2$ and compare the result with the list of levels.",
      b: "No level lies 5.00 eV above $n = 2$, but look at where the electron would end up. What is true of an electron whose energy is above zero?",
      d: "Add 2.55 eV to the energy of the level $n = 2$ and compare the result with the list of levels.",
    },
    defaultIncorrectFeedback: "Add each photon's energy to $E_2$ and ask whether an electron can have the energy you get.",
  },
  hints: [
    { text: "If the atom absorbs the photon, the electron's new energy is $E_2$ plus the energy of the photon." },
    { text: "Below zero, the new energy must be one of the levels." },
    { text: "Above zero the electron is free, and a free electron can have any kinetic energy." },
  ],
  solution: {
    steps: [
      { description: "With 1.89 eV the electron reaches the level $n = 3$.", latex: "-3.40 + 1.89 = -1.51\\text{ eV} = E_3" },
      { description: "With 2.55 eV it reaches the level $n = 4$.", latex: "-3.40 + 2.55 = -0.85\\text{ eV} = E_4" },
      { description: "With 5.00 eV it leaves the atom with 1.60 eV of kinetic energy.", latex: "-3.40 + 5.00 = +1.60\\text{ eV}" },
      { description: "With 2.20 eV it would need an energy between $E_3$ and $E_4$, and there is no level there.", latex: "-3.40 + 2.20 = -1.20\\text{ eV}" },
    ],
    finalAnswer: "The photon of 2.20 eV.",
  },
  explanation: {
    correctIdea: "Below the ionization energy a photon is absorbed only if its energy matches a difference between two levels.",
    whyCorrect:
      "2.20 eV is more than the jump to $n = 3$ needs and less than the jump to $n = 4$ needs. The atom cannot take a part of a photon, so it does not absorb this one.",
    whyWrong: [
      { optionId: "a", text: "1.89 eV is the difference between $n = 2$ and $n = 3$, the red line of hydrogen." },
      { optionId: "b", text: "5.00 eV is above the 3.40 eV that free the electron from $n = 2$, and above that value any energy will do." },
      { optionId: "d", text: "2.55 eV is the difference between $n = 2$ and $n = 4$, the blue-green line." },
    ],
  },
};
