import type { NumericProblem } from "@/lib/problems/types";

export const momentumOfARedPhoton: NumericProblem = {
  meta: {
    slug: "momentum-of-a-red-photon",
    title: "The Momentum of a Red Photon",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/photons-and-compton-scattering",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["photon-momentum"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/photons-and-compton-scattering"],
  },
  question: {
    type: "numeric",
    prompt:
      "A helium-neon laser gives red light of wavelength 633 nm. What is the momentum of one of its photons, in units of $10^{-27}$ kg m/s? Use $h = 6.626\\times10^{-34}$ J s.",
    inputHint: "the number in front of 10⁻²⁷ kg m/s, to two decimals",
  },
  answer: {
    type: "numeric",
    value: 6.626e-34 / 633e-9 / 1e-27,
    tolerance: 0.01,
    incorrectFeedback: "The momentum of a photon follows from its wavelength alone. Check the formula, and check that the wavelength is in meters.",
    nearMisses: [
      { value: 3.14, tolerance: 0.02, feedback: "$3.14\\times10^{-19}$ J is the energy of the photon, $hc/\\lambda$. Divide it by the speed of light to get the momentum." },
      { value: 4.19, tolerance: 0.02, feedback: "You multiplied $h$ by the wavelength. A longer wavelength means less momentum, so the wavelength belongs below the line." },
      { value: 1.05e-27, tolerance: 1e-29, feedback: "The value is right. Here only the number in front of $10^{-27}$ is asked for." },
    ],
  },
  hints: [
    { text: "A photon has no mass, so $p = mv$ is of no use here. Which formula uses the wavelength?" },
    { text: "The momentum is Planck's constant divided by the wavelength, $p = h/\\lambda$." },
    { text: "Write the wavelength in meters: 633 nm is $633\\times10^{-9}$ m." },
  ],
  solution: {
    steps: [
      {
        description: "Divide Planck's constant by the wavelength in meters:",
        latex: "\\begin{aligned} p &= \\frac{h}{\\lambda} \\\\ &= \\frac{6.626\\times10^{-34}\\text{ J s}}{633\\times10^{-9}\\text{ m}} \\\\ &= 1.05\\times10^{-27}\\text{ kg m/s} \\end{aligned}",
      },
    ],
    finalAnswer: "$p = 1.05\\times10^{-27}$ kg m/s.",
  },
  explanation: {
    correctIdea: "The momentum of a photon is $h/\\lambda$, so its wavelength is all you need.",
    whyCorrect:
      "The energy of the photon is $hc/\\lambda$, and for something without mass the momentum is the energy divided by $c$. That leaves $h/\\lambda$.",
    whyWrong: [
      "Using $p = mv$ gives zero, because the photon has no mass. That formula holds only for things much slower than light.",
      "Leaving the wavelength in nanometers makes the answer a thousand million times too small.",
    ],
  },
};
