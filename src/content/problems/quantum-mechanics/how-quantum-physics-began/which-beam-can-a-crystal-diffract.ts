import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const whichBeamCanACrystalDiffract: MultipleChoiceProblem = {
  meta: {
    slug: "which-beam-can-a-crystal-diffract",
    title: "Which Beam Shows Its Waves at a Crystal?",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/matter-waves-and-the-de-broglie-wavelength",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["de-broglie-wavelength", "matter-waves", "electron-diffraction"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/matter-waves-and-the-de-broglie-wavelength"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "The rows of atoms in a crystal are 0.3 nm apart. Four beams hit it head-on. For which one is the first peak far from the incoming beam, at an angle that is easy to measure? An electron has the mass $9.11\\times10^{-31}$ kg and a proton $1.67\\times10^{-27}$ kg.",
    options: [
      { id: "a", text: "Protons at $3\\times10^6$ m/s" },
      { id: "b", text: "Electrons at $3\\times10^3$ m/s" },
      { id: "c", text: "Electrons at $3\\times10^6$ m/s" },
      { id: "d", text: "Dust grains of $10^{-9}$ kg at 1 mm/s" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "c",
    optionFeedback: {
      a: "These protons have a wavelength of about 0.00013 nm, over 2000 times shorter than the distance between the rows. Their first peak is less than a tenth of a degree from the beam.",
      b: "Slow electrons have a long wave, and here it is too long: about 240 nm. The extra distance from one row to the next can never be more than 0.3 nm, so it cannot reach one wavelength.",
      d: "The grains are slow, but their mass is enormous compared with that of an electron. Work out $h/(mv)$ and compare it with 0.3 nm.",
    },
    defaultIncorrectFeedback: "Work out $h/(mv)$ for each beam and compare it with the 0.3 nm between the rows.",
  },
  hints: [
    { text: "Each beam has a wavelength $h/(mv)$. Compare it with the distance between the rows." },
    { text: "The first peak is where $d\\sin\\theta = \\lambda$. What happens if $\\lambda$ is much smaller than $d$, and what if it is larger than $d$?" },
    { text: "For a clear peak you need a wavelength a little shorter than 0.3 nm." },
  ],
  solution: {
    steps: [
      {
        description: "The electrons at $3\\times10^6$ m/s:",
        latex: "\\begin{aligned} \\lambda &= \\frac{6.626\\times10^{-34}}{(9.11\\times10^{-31})(3\\times10^{6})}\\text{ m} \\\\ &= 0.242\\text{ nm} \\end{aligned}",
      },
      {
        description: "This is a little less than 0.3 nm, so the first peak is at a large angle:",
        latex: "\\begin{aligned} \\sin\\theta &= \\frac{\\lambda}{d} \\\\ &= \\frac{0.242\\text{ nm}}{0.3\\text{ nm}} \\\\ &= 0.81 \\\\ \\theta &= 54° \\end{aligned}",
      },
      {
        description:
          "The protons have 1836 times the mass at the same speed, so their wavelength is 1836 times shorter, 0.00013 nm. The dust grains have $6.6\\times10^{-22}$ m. For both, the first peak is too close to the beam.",
      },
      {
        description:
          "The electrons at $3\\times10^3$ m/s have a wavelength of 240 nm. Since $\\sin\\theta$ cannot be more than 1, there is no angle with $d\\sin\\theta = \\lambda$.",
      },
    ],
    finalAnswer: "The electrons at $3\\times10^6$ m/s, with a wavelength of 0.24 nm and a first peak at 54°.",
  },
  explanation: {
    correctIdea: "A crystal shows the waves of matter when the wavelength is close to, and less than, the distance between its rows of atoms.",
    whyCorrect:
      "With 0.24 nm against 0.3 nm, neighboring rows are one wavelength out of step at 54°. That is far from the beam, so a detector can find the peak.",
    whyWrong: [
      { optionId: "a", text: "Looks only at the speed. The mass of the proton makes its wave far shorter." },
      { optionId: "b", text: "Takes the longest wave as the best one. A wave much longer than the distance between the rows gives no peak to the side." },
      { optionId: "d", text: "Takes slow motion as enough. The large mass makes the momentum large, and the wave is far smaller than a nucleus." },
    ],
  },
};
