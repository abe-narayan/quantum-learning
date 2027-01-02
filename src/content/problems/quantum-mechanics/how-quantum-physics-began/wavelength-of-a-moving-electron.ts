import type { NumericProblem } from "@/lib/problems/types";

export const wavelengthOfAMovingElectron: NumericProblem = {
  meta: {
    slug: "wavelength-of-a-moving-electron",
    title: "The Wavelength of a Moving Electron",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/matter-waves-and-the-de-broglie-wavelength",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["de-broglie-wavelength", "matter-waves"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/matter-waves-and-the-de-broglie-wavelength"],
  },
  question: {
    type: "numeric",
    prompt:
      "An electron moves at $2.50\\times10^6$ m/s. What is its de Broglie wavelength, in nanometers? Use $h = 6.626\\times10^{-34}$ J s and $m = 9.109\\times10^{-31}$ kg.",
    inputHint: "in nm, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: (6.626e-34 / (9.109e-31 * 2.5e6)) * 1e9,
    tolerance: 0.003,
    incorrectFeedback: "Find the momentum $mv$ first. Then divide Planck's constant by it, and change meters into nanometers at the end.",
    nearMisses: [
      { value: 2.91e-10, tolerance: 3e-12, feedback: "This is the wavelength in meters. One nanometer is $10^{-9}$ m, so how many nanometers is it?" },
      { value: 2.91, tolerance: 0.03, feedback: "The digits are right, but a power of ten has slipped. One nanometer is $10^{-9}$ m." },
      { value: 3.44e9, tolerance: 3e7, feedback: "You divided the momentum by $h$. The wavelength is the other way up, $h$ divided by the momentum." },
    ],
  },
  hints: [
    { text: "The de Broglie wavelength depends on one property of the electron, its momentum." },
    { text: "The electron is much slower than light, so its momentum is $p = mv$." },
    { text: "Use $\\lambda = h/(mv)$. With SI units the result is in meters. Divide by $10^{-9}$ to get nanometers." },
  ],
  solution: {
    steps: [
      {
        description: "The momentum of the electron:",
        latex: "\\begin{aligned} p &= (9.109\\times10^{-31}\\text{ kg}) \\\\ &\\quad\\times(2.50\\times10^{6}\\text{ m/s}) \\\\ &= 2.28\\times10^{-24}\\text{ kg m/s} \\end{aligned}",
      },
      {
        description: "Divide Planck's constant by it:",
        latex: "\\begin{aligned} \\lambda &= \\frac{6.626\\times10^{-34}\\text{ J s}}{2.28\\times10^{-24}\\text{ kg m/s}} \\\\ &= 2.91\\times10^{-10}\\text{ m} \\end{aligned}",
      },
    ],
    finalAnswer: "$\\lambda = 0.291$ nm.",
  },
  explanation: {
    correctIdea: "The wavelength is Planck's constant divided by the momentum.",
    whyCorrect:
      "The speed is less than 1% of the speed of light, so $p = mv$ is accurate enough. The result is about the distance between atoms in a solid, which is why a crystal can show the wave of such an electron.",
    whyWrong: [
      "Dividing the momentum by $h$ gives a number that grows with the speed. A faster electron has a shorter wave.",
      "An answer of $2.91\\times10^{-10}$ is in meters, not nanometers.",
    ],
  },
};
