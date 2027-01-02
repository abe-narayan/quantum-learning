import type { NumericProblem } from "@/lib/problems/types";
import { WORK_FUNCTION_EV } from "@/lib/quantum/lightQuanta";

export const photoelectricMaxKineticEnergy: NumericProblem = {
  meta: {
    slug: "photoelectric-max-kinetic-energy",
    title: "The Fastest Electrons from Aluminum",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/blackbody-radiation-and-the-photoelectric-effect",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["photoelectric-effect", "photon-energy"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/blackbody-radiation-and-the-photoelectric-effect"],
  },
  question: {
    type: "numeric",
    prompt:
      "Ultraviolet light of wavelength 250 nm falls on aluminum, whose work function is 4.08 eV. What is the largest kinetic energy of the electrons that come out, in electronvolts? Use $hc = 1240$ eV nm.",
    inputHint: "in eV, to two decimals",
  },
  answer: {
    type: "numeric",
    value: 1240 / 250 - WORK_FUNCTION_EV.aluminum,
    tolerance: 0.01,
    incorrectFeedback:
      "Find the energy of one quantum of this light, $hc/\\lambda$, then take away what the electron pays to leave the metal.",
    nearMisses: [
      { value: 4.96, feedback: "4.96 eV is the energy of one quantum of this light. The electron spends part of it to leave the metal." },
      { value: 9.04, feedback: "You added the work function. It is a cost, so it is subtracted from the energy of the quantum." },
      { value: 4.08, feedback: "4.08 eV is the work function, the cost of leaving. The kinetic energy is what the quantum brings beyond that." },
      { value: -0.88, feedback: "The sign is reversed. The quantum brings more energy than the work function takes, so the electron has energy left over." },
    ],
  },
  hints: [
    { text: "One electron takes in one quantum of light. Start with the energy of that quantum." },
    { text: "With the wavelength in nanometers, $hf = hc/\\lambda = 1240/\\lambda$ gives the energy directly in electronvolts." },
    { text: "Leaving the metal costs at least the work function. Use $K_{\\max} = hf - W$." },
  ],
  solution: {
    steps: [
      { description: "The energy of one quantum:", latex: "\\begin{aligned} hf &= \\frac{hc}{\\lambda} \\\\ &= \\frac{1240\\text{ eV nm}}{250\\text{ nm}} \\\\ &= 4.96\\text{ eV} \\end{aligned}" },
      { description: "Subtract the work function of aluminum:", latex: "\\begin{aligned} K_{\\max} &= 4.96\\text{ eV} - 4.08\\text{ eV} \\\\ &= 0.88\\text{ eV} \\end{aligned}" },
    ],
    finalAnswer: "$K_{\\max} = 0.88$ eV, so a stopping voltage of 0.88 V holds back every electron.",
  },
  explanation: {
    correctIdea: "The fastest electrons keep the energy of one quantum minus the work function.",
    whyCorrect:
      "An electron takes in one whole quantum, 4.96 eV, and needs at least 4.08 eV to get out. Electrons that lose more on the way out are slower, so 0.88 eV is the largest value and not the energy of every electron.",
    whyWrong: [
      "4.96 eV leaves out the cost of leaving the metal.",
      "9.04 eV adds the work function, which would give the electron more energy than the light brought.",
    ],
  },
};
