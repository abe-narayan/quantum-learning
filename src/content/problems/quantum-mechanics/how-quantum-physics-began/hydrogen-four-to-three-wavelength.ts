import type { NumericProblem } from "@/lib/problems/types";

export const hydrogenFourToThreeWavelength: NumericProblem = {
  meta: {
    slug: "hydrogen-four-to-three-wavelength",
    title: "A Hydrogen Line That the Eye Cannot See",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/atomic-spectra-and-the-bohr-model",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["bohr-model", "atomic-spectra", "photon-energy"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/atomic-spectra-and-the-bohr-model"],
  },
  question: {
    type: "numeric",
    prompt:
      "An electron in hydrogen falls from $n = 4$ to $n = 3$. What is the wavelength of the light, in nanometers? Use $E_n = -13.6\\text{ eV}/n^2$ and $hc = 1240$ eV nm.",
    inputHint: "in nm, to the nearest 10",
  },
  answer: {
    type: "numeric",
    value: 1240 / (13.6 / 9 - 13.6 / 16),
    tolerance: 15,
    incorrectFeedback:
      "Find the energies of both levels, take their difference, and turn that energy into a wavelength with $\\lambda = hc/E$.",
    nearMisses: [
      { value: 1459, tolerance: 8, feedback: "You used the energy of the level $n = 4$ alone. The photon carries the difference between the two levels." },
      { value: 821, tolerance: 6, feedback: "You used the energy of the level $n = 3$ alone. The photon carries the difference between the two levels." },
      { value: 525, tolerance: 5, feedback: "You added the sizes of the two energies. Both levels lie below zero, so the gap between them is the difference." },
      { value: 0.661, tolerance: 0.01, feedback: "That is the energy of the photon in electronvolts. One step is left: turn it into a wavelength." },
      { value: 1094, tolerance: 15, feedback: "You divided by $n$ where the formula has $n^2$." },
    ],
  },
  hints: [
    { text: "The photon takes away the energy that the atom loses. Which two energies do you need for that?" },
    { text: "The levels are $-13.6/16$ and $-13.6/9$ eV. Keep three decimals, because you are about to subtract two numbers of similar size." },
    { text: "Once you have the energy of the photon in electronvolts, use $\\lambda = hc/E$." },
  ],
  solution: {
    steps: [
      { description: "The two levels:", latex: "\\begin{aligned} E_4 &= -\\frac{13.6\\text{ eV}}{16} = -0.850\\text{ eV} \\\\ E_3 &= -\\frac{13.6\\text{ eV}}{9} = -1.511\\text{ eV} \\end{aligned}" },
      { description: "The photon carries the difference:", latex: "\\begin{aligned} hf &= -0.850\\text{ eV} - (-1.511\\text{ eV}) \\\\ &= 0.661\\text{ eV} \\end{aligned}" },
      { description: "Turn the energy into a wavelength:", latex: "\\begin{aligned} \\lambda &= \\frac{1240\\text{ eV nm}}{0.661\\text{ eV}} \\\\ &= 1876\\text{ nm} \\end{aligned}" },
    ],
    finalAnswer: "About 1880 nm. This is infrared light, since red light ends near 700 nm.",
  },
  explanation: {
    correctIdea: "The energy of the photon is the difference between the two levels, and a small energy means a long wavelength.",
    whyCorrect:
      "The levels $n = 3$ and $n = 4$ lie close together, so the photon has only 0.661 eV. Visible light needs at least about 1.8 eV.",
    whyWrong: [
      "1459 nm and 821 nm each come from the energy of a single level, which would be the energy needed to free the electron from it.",
      "525 nm comes from adding the two energies.",
    ],
  },
};
