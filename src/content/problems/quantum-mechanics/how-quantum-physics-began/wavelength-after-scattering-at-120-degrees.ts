import type { NumericProblem } from "@/lib/problems/types";

export const wavelengthAfterScatteringAt120Degrees: NumericProblem = {
  meta: {
    slug: "wavelength-after-scattering-at-120-degrees",
    title: "X-rays Scattered through 120°",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/photons-and-compton-scattering",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["compton-scattering"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/photons-and-compton-scattering"],
  },
  question: {
    type: "numeric",
    prompt:
      "X-rays of wavelength 50.0 pm are scattered through $120^\\circ$ by loosely held electrons. What is the wavelength of the scattered X-rays, in picometers? Use $h/m_ec = 2.426$ pm.",
    inputHint: "in pm, to one decimal",
  },
  answer: {
    type: "numeric",
    value: 50 + 2.426 * 1.5, // 1 - cos 120° is 1.5; h/mc as the prompt gives it
    tolerance: 0.06,
    incorrectFeedback:
      "First find the increase in wavelength from the angle, then add it to the wavelength before. Watch the sign of the cosine beyond $90^\\circ$.",
    nearMisses: [
      { value: 51.21, tolerance: 0.05, feedback: "The cosine of $120^\\circ$ is negative. Taking away a negative number makes $1-\\cos\\theta$ larger than 1." },
      { value: 3.64, tolerance: 0.05, feedback: "3.64 pm is the increase in wavelength. The question asks for the wavelength after the scattering." },
      { value: 46.36, tolerance: 0.05, feedback: "You took the change away. The photon gives energy to the electron. What does that do to its wavelength?" },
      { value: 50.45, tolerance: 0.05, feedback: "Your calculator read 120 as radians. Switch it to degrees." },
    ],
  },
  hints: [
    { text: "The increase in wavelength depends only on the angle. Find it first." },
    { text: "Use $\\Delta\\lambda = (h/m_ec)(1-\\cos\\theta)$." },
    { text: "$\\cos 120^\\circ = -0.5$, so the bracket is $1 + 0.5$." },
  ],
  solution: {
    steps: [
      {
        description: "The increase at this angle:",
        latex: "\\begin{aligned} \\Delta\\lambda &= (2.426\\text{ pm})(1 - (-0.5)) \\\\ &= 3.64\\text{ pm} \\end{aligned}",
      },
      {
        description: "Add it to the wavelength before:",
        latex: "\\begin{aligned} \\lambda' &= 50.0\\text{ pm} + 3.64\\text{ pm} \\\\ &= 53.6\\text{ pm} \\end{aligned}",
      },
    ],
    finalAnswer: "$\\lambda' = 53.6$ pm.",
  },
  explanation: {
    correctIdea: "The angle fixes the increase in wavelength, and the increase is added to the wavelength before.",
    whyCorrect:
      "Beyond $90^\\circ$ the photon is thrown back, and the electron takes more energy than at $90^\\circ$. So the increase is larger than one Compton wavelength.",
    whyWrong: [
      "51.2 pm uses $+0.5$ for the cosine, which belongs to $60^\\circ$.",
      "46.4 pm would mean that the photon gained energy from an electron at rest.",
    ],
  },
};
