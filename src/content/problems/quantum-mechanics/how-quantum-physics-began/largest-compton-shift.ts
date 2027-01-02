import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const largestComptonShift: MultipleChoiceProblem = {
  meta: {
    slug: "largest-compton-shift",
    title: "The Largest Possible Shift",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/photons-and-compton-scattering",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "multiple-choice",
    tags: ["compton-scattering"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/photons-and-compton-scattering"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "X-rays are scattered by electrons that are free and at rest. At which angle does the wavelength grow the most, and by how much?",
    options: [
      { id: "a", text: "At $90^\\circ$, by one Compton wavelength, $h/m_ec$." },
      { id: "b", text: "At $180^\\circ$, by two Compton wavelengths, $2h/m_ec$." },
      { id: "c", text: "At $0^\\circ$, by two Compton wavelengths, $2h/m_ec$." },
      { id: "d", text: "At $180^\\circ$, by an amount that grows with the wavelength of the X-rays." },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "b",
    optionFeedback: {
      a: "The value is right for this angle. But the cosine goes on falling beyond $90^\\circ$, so $1-\\cos\\theta$ goes on growing.",
      c: "At $0^\\circ$ the photon goes straight on. Put $\\cos 0^\\circ = 1$ into the formula and see what is left.",
      d: "The angle is right. Look at the formula again: which quantities are in it, and is the first wavelength one of them?",
    },
    defaultIncorrectFeedback: "Ask for which angle $1-\\cos\\theta$ is largest, and what its value is there.",
  },
  hints: [
    { text: "Only one factor in the formula depends on the angle." },
    { text: "The cosine lies between $-1$ and $1$. Which of its values makes $1-\\cos\\theta$ largest?" },
    { text: "Think of the collision as well: in which direction must the photon leave to give the electron the hardest push?" },
  ],
  solution: {
    steps: [
      { description: "The increase is largest where the cosine is smallest. Its smallest value is $-1$, at $180^\\circ$.", latex: "1-\\cos 180^\\circ = 1-(-1) = 2" },
      { description: "So the largest increase is two Compton wavelengths:", latex: "\\begin{aligned} \\Delta\\lambda_{\\max} &= \\frac{2h}{m_ec} \\\\ &= 2(2.426\\text{ pm}) = 4.85\\text{ pm} \\end{aligned}" },
    ],
    finalAnswer: "At $180^\\circ$, where the photon comes straight back, by $2h/m_ec = 4.85$ pm.",
  },
  explanation: {
    correctIdea: "A photon that comes straight back has given the electron the most energy and momentum.",
    whyCorrect:
      "The factor $1-\\cos\\theta$ runs from 0 for a photon that goes straight on to 2 for one that comes straight back. Nothing else in the formula can change.",
    whyWrong: [
      { optionId: "a", text: "Stops at $90^\\circ$, where the cosine is zero. Beyond it the cosine is negative and the increase is larger." },
      { optionId: "c", text: "Takes the cosine with the wrong sign. At $0^\\circ$ the photon is not deflected and loses nothing." },
      { optionId: "d", text: "Has the right angle, but the increase is the same for X-rays of every wavelength." },
    ],
  },
};
