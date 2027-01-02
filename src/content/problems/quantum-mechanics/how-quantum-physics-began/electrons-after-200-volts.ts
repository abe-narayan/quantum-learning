import type { NumericProblem } from "@/lib/problems/types";

export const electronsAfter200Volts: NumericProblem = {
  meta: {
    slug: "electrons-after-200-volts",
    title: "Electrons After 200 Volts",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/matter-waves-and-the-de-broglie-wavelength",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["de-broglie-wavelength", "matter-waves"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/matter-waves-and-the-de-broglie-wavelength"],
  },
  question: {
    type: "numeric",
    prompt:
      "Electrons start at rest and cross a voltage of 200 V. What is their de Broglie wavelength, in nanometers? Use $h = 6.626\\times10^{-34}$ J s, $m = 9.109\\times10^{-31}$ kg and $e = 1.602\\times10^{-19}$ C.",
    inputHint: "in nm, to 4 decimal places",
  },
  answer: {
    type: "numeric",
    value: (6.626e-34 / Math.sqrt(2 * 9.109e-31 * 1.602e-19 * 200)) * 1e9,
    tolerance: 0.0008,
    incorrectFeedback: "The voltage gives the kinetic energy, $eV$. Find the momentum from $eV = p^2/2m$, then use $\\lambda = h/p$.",
    nearMisses: [
      { value: 0.1226, tolerance: 0.0008, feedback: "A factor of 2 is missing under the square root. Kinetic energy is $p^2/2m$, so $p = \\sqrt{2meV}$." },
      { value: 0.00613, tolerance: 0.0001, feedback: "You divided by the voltage itself. The momentum grows as the square root of the voltage." },
      { value: 17.34, tolerance: 0.1, feedback: "You multiplied by the square root of the voltage. A higher voltage gives more momentum and so a shorter wave." },
      { value: 8.67e-11, tolerance: 1e-12, feedback: "This is the wavelength in meters. The question asks for nanometers." },
    ],
  },
  hints: [
    { text: "An electron that crosses a voltage $V$ from rest gains the kinetic energy $eV$." },
    { text: "Kinetic energy and momentum are linked by $eV = p^2/2m$. Solve this for $p$." },
    { text: "With $p = \\sqrt{2meV}$, the wavelength is $h/p$. The short form $1.226\\text{ nm}/\\sqrt{V}$ is a good check." },
  ],
  solution: {
    steps: [
      {
        description: "The kinetic energy is $eV$:",
        latex: "\\begin{aligned} eV &= (1.602\\times10^{-19}\\text{ C})(200\\text{ V}) \\\\ &= 3.20\\times10^{-17}\\text{ J} \\end{aligned}",
      },
      {
        description: "The momentum follows from $eV = p^2/2m$:",
        latex: "\\begin{aligned} p &= \\sqrt{2m\\,eV} \\\\ &= \\sqrt{5.84\\times10^{-47}} \\\\ &= 7.64\\times10^{-24}\\text{ kg m/s} \\end{aligned}",
      },
      {
        description: "Divide Planck's constant by it:",
        latex: "\\begin{aligned} \\lambda &= \\frac{6.626\\times10^{-34}\\text{ J s}}{7.64\\times10^{-24}\\text{ kg m/s}} \\\\ &= 8.67\\times10^{-11}\\text{ m} \\end{aligned}",
      },
    ],
    finalAnswer: "$\\lambda = 0.0867$ nm. The short form gives the same: $1.226\\text{ nm}/\\sqrt{200} = 0.0867$ nm.",
  },
  explanation: {
    correctIdea: "The voltage fixes the kinetic energy, the kinetic energy fixes the momentum, and the momentum fixes the wavelength.",
    whyCorrect:
      "Twice the voltage of the 100 V example in the lesson gives $\\sqrt2$ times the momentum, so the wavelength is $0.1226/\\sqrt2 = 0.0867$ nm.",
    whyWrong: [
      "0.1226 nm leaves out the 2 in $p^2/2m$. It is the wavelength at 100 V.",
      "0.00613 nm treats the momentum as proportional to the voltage. It is the energy that is proportional to the voltage.",
    ],
  },
};
