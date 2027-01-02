import type { NumericProblem } from "@/lib/problems/types";

/* One of Davisson and Germer's measurements, at 65 V (arXiv:1307.6049). */
const SPACING_NM = 0.215;
const wavelength = SPACING_NM * Math.sin((44 * Math.PI) / 180);

export const electronSpeedFromANickelCrystal: NumericProblem = {
  meta: {
    slug: "electron-speed-from-a-nickel-crystal",
    title: "Electron Speed from a Nickel Crystal",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/matter-waves-and-the-de-broglie-wavelength",
    difficulty: "intermediate",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["de-broglie-wavelength", "davisson-germer-experiment", "electron-diffraction"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/matter-waves-and-the-de-broglie-wavelength"],
  },
  question: {
    type: "numeric",
    prompt:
      "An electron beam hits a nickel crystal head-on. The rows of atoms at the surface are 0.215 nm apart, and the first peak is at 44° from the incoming beam. How fast are the electrons, in units of $10^6$ m/s? Use $h = 6.626\\times10^{-34}$ J s and $m = 9.109\\times10^{-31}$ kg.",
    inputHint: "the number in front of 10⁶ m/s, to 2 decimal places",
  },
  answer: {
    type: "numeric",
    value: 6.626e-34 / (9.109e-31 * wavelength * 1e-9) / 1e6,
    tolerance: 0.04,
    incorrectFeedback: "Work in two stages. The angle and the spacing of the rows give the wavelength. The wavelength then gives the momentum, and with it the speed.",
    nearMisses: [
      { value: 3.38, tolerance: 0.03, feedback: "This takes the spacing of the rows as the wavelength. At the first peak the wavelength is the extra distance from one row to the next, which depends on the angle." },
      { value: 4.7, tolerance: 0.03, feedback: "You used the cosine of the angle. For a beam that hits the surface head-on, the extra distance is $d\\sin\\theta$." },
      { value: 191, tolerance: 2, feedback: "Your calculator took 44 as radians. Set it to degrees, where $\\sin 44° = 0.695$." },
      { value: 4.87e6, tolerance: 4e4, feedback: "The speed is right. Here only the number in front of $10^6$ is asked for." },
    ],
  },
  hints: [
    { text: "What has to be true of the waves from two neighboring rows for them to add up at the first peak?" },
    { text: "The extra distance from one row to the next is $d\\sin\\theta$, and at the first peak it equals one wavelength." },
    { text: "Once you have $\\lambda$ in meters, solve $\\lambda = h/(mv)$ for the speed." },
  ],
  solution: {
    steps: [
      {
        description: "At the first peak the extra distance between neighboring rows is one wavelength:",
        latex: "\\begin{aligned} \\lambda &= d\\sin\\theta \\\\ &= (0.215\\text{ nm})\\sin 44° \\\\ &= 0.1494\\text{ nm} \\end{aligned}",
      },
      {
        description: "The momentum of an electron with this wavelength:",
        latex: "\\begin{aligned} p &= \\frac{h}{\\lambda} \\\\ &= \\frac{6.626\\times10^{-34}\\text{ J s}}{1.494\\times10^{-10}\\text{ m}} \\\\ &= 4.44\\times10^{-24}\\text{ kg m/s} \\end{aligned}",
      },
      {
        description: "Divide by the mass:",
        latex: "\\begin{aligned} v &= \\frac{p}{m} \\\\ &= \\frac{4.44\\times10^{-24}\\text{ kg m/s}}{9.109\\times10^{-31}\\text{ kg}} \\\\ &= 4.87\\times10^{6}\\text{ m/s} \\end{aligned}",
      },
    ],
    finalAnswer: "$v = 4.87\\times10^6$ m/s.",
  },
  explanation: {
    correctIdea: "The crystal measures the wavelength, and the wavelength gives the momentum.",
    whyCorrect:
      "Davisson and Germer saw this peak at 65 V. From the voltage the speed is $4.78\\times10^6$ m/s, which agrees with the crystal to about 2%.",
    whyWrong: [
      "Taking 0.215 nm as the wavelength would put the peak at 90°, along the surface.",
      "With the cosine, a peak straight back toward the beam would need the longest extra distance, although there the waves from all rows travel equally far.",
    ],
  },
};
