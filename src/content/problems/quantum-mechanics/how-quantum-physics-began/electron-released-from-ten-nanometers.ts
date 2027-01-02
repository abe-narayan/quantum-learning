import type { NumericProblem } from "@/lib/problems/types";

/** Time in ns for the velocity spread of a 10 nm state to cover 1 mm, with ħ/2 and m as the prompt gives them. */
const nanoseconds = (1e-3 / (5.27e-35 / 10e-9 / 9.11e-31)) * 1e9;

export const electronReleasedFromTenNanometers: NumericProblem = {
  meta: {
    slug: "electron-released-from-ten-nanometers",
    title: "An Electron Released from 10 Nanometers",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/the-uncertainty-principle",
    difficulty: "intermediate",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["uncertainty", "position-momentum"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/the-uncertainty-principle"],
  },
  question: {
    type: "numeric",
    prompt:
      "An electron has a position spread of 10 nm and the smallest momentum spread this allows. It is released and flies freely. After how many nanoseconds has its position spread grown to about 1.0 mm? Use $\\hbar/2 = 5.27\\times10^{-35}$ J s and $m = 9.11\\times10^{-31}$ kg, and take the spread after a time $t$ as $\\Delta v\\,t$, since 10 nm is tiny next to 1 mm.",
    inputHint: "in ns, to the nearest whole number",
  },
  answer: {
    type: "numeric",
    value: nanoseconds,
    tolerance: 3,
    incorrectFeedback:
      "Work in three steps: the smallest momentum spread from $\\Delta x$, the velocity spread from the mass, and the time from distance divided by velocity.",
    nearMisses: [
      { value: nanoseconds / 2, tolerance: 2, feedback: "Your velocity spread is twice too large. Check whether you used $\\hbar$ where the relation has $\\hbar/2$." },
      { value: nanoseconds / (4 * Math.PI), tolerance: 0.5, feedback: "You used $h$ where the relation has $h/4\\pi$." },
      { value: nanoseconds / 1000, tolerance: 0.005, feedback: "The digits are right, but this is in microseconds. One microsecond is 1000 ns." },
      { value: nanoseconds * 1e-9, tolerance: 3e-9, feedback: "That is the right time in seconds. The question asks for nanoseconds." },
      { value: 5788, tolerance: 20, feedback: "That is the velocity spread in m/s. One step is left: the time it takes to cover 1.0 mm." },
    ],
  },
  hints: [
    { text: "The electron spreads out because its velocity has a spread. Find that spread first." },
    { text: "Two divisions lead to it: $\\Delta p = (\\hbar/2)/\\Delta x$, and then $\\Delta v = \\Delta p/m$." },
    { text: "With the velocity spread known, use $t = \\text{distance}/\\Delta v$. Convert millimeters to meters, and seconds to nanoseconds at the end." },
  ],
  solution: {
    steps: [
      { description: "The smallest spread in momentum:", latex: "\\begin{aligned} \\Delta p &= \\frac{5.27\\times10^{-35}\\text{ J s}}{1.0\\times10^{-8}\\text{ m}} \\\\ &= 5.27\\times10^{-27}\\text{ kg m/s} \\end{aligned}" },
      { description: "The spread in velocity:", latex: "\\begin{aligned} \\Delta v &= \\frac{5.27\\times10^{-27}\\text{ kg m/s}}{9.11\\times10^{-31}\\text{ kg}} \\\\ &= 5.79\\times10^{3}\\text{ m/s} \\end{aligned}" },
      { description: "The time to spread over 1.0 mm:", latex: "\\begin{aligned} t &= \\frac{1.0\\times10^{-3}\\text{ m}}{5.79\\times10^{3}\\text{ m/s}} \\\\ &= 1.73\\times10^{-7}\\text{ s} \\\\ &= 173\\text{ ns} \\end{aligned}" },
    ],
    finalAnswer: "About 173 ns.",
  },
  explanation: {
    correctIdea: "A narrow start means a wide spread of velocities, and that makes the electron spread out quickly.",
    whyCorrect:
      "The spread in velocity stays the same in free flight, so the spread in position grows in proportion to the time once it is much larger than the 10 nm it started from.",
    whyWrong: [
      "About 86 ns comes from using $\\hbar$ in place of $\\hbar/2$.",
      "5790 is the velocity spread in m/s, and the time still has to be found.",
    ],
  },
};
