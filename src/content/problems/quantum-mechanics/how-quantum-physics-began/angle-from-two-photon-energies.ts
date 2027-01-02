import type { NumericProblem } from "@/lib/problems/types";

/* The wavelengths in pm, to two decimals, from the constants of the prompt. */
const BEFORE_PM = 41.33; // 1239.8 / 30.0
const AFTER_PM = 44.28; // 1239.8 / 28.0

export const angleFromTwoPhotonEnergies: NumericProblem = {
  meta: {
    slug: "angle-from-two-photon-energies",
    title: "Which Way Did the Photon Go?",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/photons-and-compton-scattering",
    difficulty: "intermediate",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["compton-scattering", "photon-energy"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/photons-and-compton-scattering"],
  },
  question: {
    type: "numeric",
    prompt:
      "An X-ray photon of 30.0 keV hits an electron that is almost free, and a photon of 28.0 keV comes out. Through what angle was the photon scattered, in degrees? Use $hc = 1239.8$ keV pm and $h/m_ec = 2.426$ pm, and keep two decimals in the wavelengths.",
    inputHint: "in degrees, to the nearest degree",
  },
  answer: {
    type: "numeric",
    value: (Math.acos(1 - (AFTER_PM - BEFORE_PM) / 2.426) * 180) / Math.PI,
    tolerance: 1.5,
    incorrectFeedback:
      "Compton's formula is about wavelengths, not energies. Turn both energies into wavelengths, take the difference, and then solve for the cosine.",
    nearMisses: [
      { value: 77.5, tolerance: 1.5, feedback: "You lost a minus sign. Here $\\Delta\\lambda$ is larger than $h/m_ec$, so $1-\\cos\\theta$ is larger than 1 and the cosine is negative." },
      { value: 1.79, tolerance: 0.03, feedback: "That is the angle in radians. The question asks for degrees." },
    ],
  },
  hints: [
    { text: "The formula for the angle needs the increase in wavelength. What are the two wavelengths?" },
    { text: "Use $\\lambda = hc/E$ for each photon. The photon with less energy has the longer wavelength." },
    { text: "Solve $\\Delta\\lambda = (h/m_ec)(1-\\cos\\theta)$ for $\\cos\\theta$. The result may be negative." },
  ],
  solution: {
    steps: [
      {
        description: "The two wavelengths:",
        latex: "\\begin{aligned} \\lambda &= \\frac{1239.8\\text{ keV pm}}{30.0\\text{ keV}} \\\\ &= 41.33\\text{ pm} \\\\ \\lambda' &= \\frac{1239.8\\text{ keV pm}}{28.0\\text{ keV}} \\\\ &= 44.28\\text{ pm} \\end{aligned}",
      },
      {
        description: "The increase, compared with the Compton wavelength:",
        latex: "\\begin{aligned} 1-\\cos\\theta &= \\frac{\\Delta\\lambda}{h/m_ec} \\\\ &= \\frac{2.95\\text{ pm}}{2.426\\text{ pm}} = 1.216 \\end{aligned}",
      },
      {
        description: "Solve for the angle:",
        latex: "\\begin{aligned} \\cos\\theta &= 1 - 1.216 = -0.216 \\\\ \\theta &= 102.5^\\circ \\end{aligned}",
      },
    ],
    finalAnswer: "$\\theta \\approx 102.5^\\circ$, a little backward of sideways.",
  },
  explanation: {
    correctIdea: "The two energies give two wavelengths, and their difference fixes the angle.",
    whyCorrect:
      "The electron was at rest and almost free, so the energy that the photon lost is tied to one angle. An increase of more than 2.43 pm always means an angle beyond $90^\\circ$.",
    whyWrong: [
      "Putting the energies straight into the formula does not work, because the formula holds for wavelengths.",
      "An angle near $77^\\circ$ comes from dropping the minus sign of the cosine.",
    ],
  },
};
