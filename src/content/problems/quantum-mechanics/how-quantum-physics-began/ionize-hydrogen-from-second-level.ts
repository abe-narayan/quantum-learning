import type { NumericProblem } from "@/lib/problems/types";

export const ionizeHydrogenFromSecondLevel: NumericProblem = {
  meta: {
    slug: "ionize-hydrogen-from-second-level",
    title: "Freeing an Electron from the Second Level",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/atomic-spectra-and-the-bohr-model",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["bohr-model", "ionization-energy"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/atomic-spectra-and-the-bohr-model"],
  },
  question: {
    type: "numeric",
    prompt:
      "The electron of a hydrogen atom is in the level $n = 2$. What is the least energy, in electronvolts, that frees it from the atom? Use $E_n = -13.6\\text{ eV}/n^2$.",
    inputHint: "in eV, to two decimals",
  },
  answer: {
    type: "numeric",
    value: 13.6 / 2 ** 2,
    tolerance: 0.02,
    incorrectFeedback:
      "A free electron at rest has the energy 0. Find the energy of the level $n = 2$, then ask how much is missing up to 0.",
    nearMisses: [
      { value: 13.6, tolerance: 0.05, feedback: "13.6 eV frees an electron from the ground state, $n = 1$. This electron starts from $n = 2$." },
      { value: 6.8, tolerance: 0.05, feedback: "You divided by $n$. The formula divides by $n^2$." },
      { value: 10.2, tolerance: 0.05, feedback: "10.2 eV is the step from $n = 1$ to $n = 2$. Here the electron goes from $n = 2$ out of the atom." },
      { value: -3.4, tolerance: 0.02, feedback: "That is the energy of the level. The energy you have to supply is the way from there up to 0, which is positive." },
    ],
  },
  hints: [
    { text: "Where on the energy scale is an electron that has only just left the atom and is at rest?" },
    { text: "Work out the energy of the starting level from the formula. Remember that $n$ is squared." },
    { text: "The energy needed is the final energy minus the starting energy. The final energy is 0." },
  ],
  solution: {
    steps: [
      { description: "The energy of the starting level:", latex: "E_2 = -\\frac{13.6\\text{ eV}}{2^2} = -3.40\\text{ eV}" },
      { description: "A free electron at rest has the energy 0, so the energy to supply is", latex: "0 - (-3.40\\text{ eV}) = 3.40\\text{ eV}" },
    ],
    finalAnswer: "3.40 eV, a quarter of the 13.6 eV needed from the ground state.",
  },
  explanation: {
    correctIdea: "The energy needed to free an electron is the distance from its level up to zero.",
    whyCorrect:
      "The level $n = 2$ lies 3.40 eV below zero. Anything above 3.40 eV also frees the electron, and the surplus becomes its kinetic energy.",
    whyWrong: [
      "13.6 eV is the ionization energy from the ground state, not from $n = 2$.",
      "10.2 eV is what separates the first two levels. It does not say how far the second one is from zero.",
    ],
  },
};
