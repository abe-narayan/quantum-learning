import { hydrogenEnergyLevel } from "@/lib/quantum/hydrogenAtom";
import type { NumericProblem } from "@/lib/problems/types";

const value = hydrogenEnergyLevel(3) - hydrogenEnergyLevel(2);

export const balmerAlphaTransitionEnergy: NumericProblem = {
  meta: {
    slug: "balmer-alpha-transition-energy",
    title: "The Balmer-Alpha Transition Energy (n=3 → n=2)",
    course: "the-hydrogen-atom",
    lesson: "quantum-mechanics/the-hydrogen-atom/hydrogen-energy-levels",
    difficulty: "beginner",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["energy-levels", "spectroscopy"],
    prerequisites: ["quantum-mechanics/the-hydrogen-atom/hydrogen-energy-levels"],
  },
  question: {
    type: "numeric",
    prompt: "What photon energy (in eV) is released when a hydrogen electron falls from $n = 3$ to $n = 2$?",
    inputHint: "in eV, positive number",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.02,
    incorrectFeedback: "Compute $E_{3}$ and $E_{2}$ separately using $-13.6/n^{2}$, then take $E_{3}$ minus $E_{2}$ (the energy released is the magnitude of the drop).",
    nearMisses: [
      { value: 1.511, tolerance: 0.02, feedback: "1.51 eV is $|E_{3}|$, the binding energy of the $n = 3$ level. The photon carries the difference between the two levels, not one of them." },
      { value: 3.4, tolerance: 0.02, feedback: "3.40 eV is $|E_{2}|$. The emitted photon carries $E_{3} - E_{2}$, the gap between the levels." },
      { value: -1.889, tolerance: 0.02, feedback: "The subtraction ran the wrong way. The electron falls to a more tightly bound level, so it releases energy and the photon energy is positive." },
      { value: 12.09, tolerance: 0.05, feedback: "12.09 eV is the $n = 3$ to $n = 1$ transition, in the Lyman series. This one ends at $n = 2$." },
    ],
  },
  hints: [
    { text: "Two energies are involved. Compute each level from the $-13.6/n^{2}$ ladder, then ask which way the subtraction goes for an emitted photon." },
    { text: "$E_{3} = -13.6/9 \\approx -1.51$ eV; $E_{2} = -13.6/4 = -3.40$ eV." },
    { text: "The released photon energy is $E_{3} - E_{2}$: a less-negative energy minus a more-negative one, so the result comes out positive." },
  ],
  solution: {
    steps: [
      { description: "$E_{3} = -13.6/9 \\approx -1.511$ eV." },
      { description: "$E_{2} = -13.6/4 = -3.40$ eV." },
      { description: "The released photon energy:", latex: "\\begin{aligned} E_{3} - E_{2} &\\approx -1.511 - (-3.40) \\\\ &= 1.89\\text{ eV} \\end{aligned}" },
    ],
    finalAnswer: "≈1.89 eV",
  },
  explanation: {
    correctIdea: "The photon carries off the energy the atom loses in the drop. This is the Balmer-alpha line, red light of wavelength 656 nm.",
    whyCorrect: "The energy lost is $E_3 - E_2$. With $E_n = -13.6\\,\\text{eV}/n^2$ that is $13.6\\,(1/4 - 1/9) \\approx 1.89$ eV.",
    whyWrong: ["Subtracting in the wrong order $(E_{2}-E_{3})$ gives a negative number, which isn't a physical emitted-photon energy."],
  },
};
