import type { NumericProblem } from "@/lib/problems/types";

export const radiusOfTheFourthBohrOrbit: NumericProblem = {
  meta: {
    slug: "radius-of-the-fourth-bohr-orbit",
    title: "The Fourth Orbit in Bohr’s Model",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/atomic-spectra-and-the-bohr-model",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["bohr-model", "bohr-radius"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/atomic-spectra-and-the-bohr-model"],
  },
  question: {
    type: "numeric",
    prompt:
      "In Bohr's model of hydrogen the second orbit has a radius of 0.212 nm. What is the radius of the fourth orbit, in nanometers?",
    inputHint: "in nm, to two decimals",
  },
  answer: {
    type: "numeric",
    value: 4 * 0.212,
    tolerance: 0.01,
    incorrectFeedback:
      "The radius grows as the square of $n$. Compare $4^2$ with $2^2$, or go back to the first orbit.",
    nearMisses: [
      { value: 0.424, tolerance: 0.005, feedback: "You doubled the radius because $n$ doubled. The radius goes as $n^2$." },
      { value: 3.39, tolerance: 0.03, feedback: "You multiplied by $4^2 = 16$. That factor belongs to the radius of the first orbit, and 0.212 nm is the second." },
      { value: 1.69, tolerance: 0.02, feedback: "This is the diameter of the orbit. The question asks for the radius." },
      { value: 0.0529, tolerance: 0.002, feedback: "This is the radius of the first orbit. It is a useful step. Now go out to $n = 4$." },
    ],
  },
  hints: [
    { text: "Which power of $n$ does the radius of an orbit grow with?" },
    { text: "Use $r_n = n^2 r_1$ for both orbits. You do not need to know $r_1$ if you divide one by the other." },
    { text: "The ratio of the two radii is $4^2/2^2$." },
  ],
  solution: {
    steps: [
      { description: "Both radii are a multiple of the first one, so their ratio is", latex: "\\frac{r_4}{r_2} = \\frac{4^2}{2^2} = 4" },
      { description: "Multiply the radius you know:", latex: "r_4 = 4\\times0.212\\text{ nm} = 0.848\\text{ nm}" },
    ],
    finalAnswer: "0.85 nm. The same follows from $16\\times0.0529$ nm.",
  },
  explanation: {
    correctIdea: "In Bohr's model the radius is proportional to $n^2$.",
    whyCorrect:
      "Doubling $n$ makes the orbit four times as large. The radius stands for a size only: in a real atom the electron does not follow a circle.",
    whyWrong: [
      "0.424 nm treats the radius as proportional to $n$.",
      "3.39 nm multiplies the second orbit by 16, although 16 is the factor from the first orbit to the fourth.",
    ],
  },
};
