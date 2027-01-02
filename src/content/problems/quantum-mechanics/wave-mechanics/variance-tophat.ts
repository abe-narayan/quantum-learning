import type { NumericProblem } from "@/lib/problems/types";

export const varianceTophat: NumericProblem = {
  meta: {
    slug: "variance-tophat",
    title: "Position Uncertainty of a Top-Hat Wavefunction",
    course: "wave-mechanics",
    lesson: "quantum-mechanics/wave-mechanics/expectation-values-in-position-space",
    difficulty: "intermediate",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["expectation-value", "variance", "uncertainty"],
    prerequisites: ["quantum-mechanics/wave-mechanics/expectation-values-in-position-space"],
  },
  question: {
    type: "numeric",
    prompt: "A normalized wavefunction is uniform on an interval of width $L = 6$. Find the position uncertainty $\\Delta x = \\sqrt{\\langle x^2\\rangle - \\langle x\\rangle^2}$.",
    inputHint: "a decimal",
  },
  answer: {
    type: "numeric",
    value: 1.7320508,
    tolerance: 0.01,
    incorrectFeedback: "The probability density is constant, $1/L$, across the interval. Work out $\\langle x\\rangle$ and $\\langle x^2\\rangle$ with it, subtract $\\langle x\\rangle^2$ from $\\langle x^2\\rangle$, then take the square root.",
    nearMisses: [
      { value: Math.sqrt(12), tolerance: 0.02, feedback: "That is $\\sqrt{L^{2}/3}$, from $\\langle x^{2}\\rangle$ alone. Subtracting $\\langle x\\rangle^{2}$ first is what turns the second moment into a variance." },
      { value: 3, feedback: "3 is $L^{2}/12$ for $L = 6$, that is the variance itself. Take its square root to get the uncertainty." },
      { value: 6, feedback: "6 is the full width $L$. $\\Delta x$ is the root-mean-square distance from the mean, and no point of the interval is more than $L/2 = 3$ from the mean, so $\\Delta x$ cannot be 6." },
    ],
  },
  hints: [
    { text: "Variance measures spread about the mean, so it cannot depend on where the interval sits. Put it wherever the integrals are easiest." },
    { text: "Compute the mean and the mean of the square from the uniform density, then subtract the square of the mean from the mean of the square." },
    { text: "The two moments differ by a fraction of L squared. Take the square root at the end: the question asks for $\\Delta x$, not its square." },
  ],
  solution: {
    steps: [
      { description: "Place the interval at $0 \\le x \\le L$, where the probability density is $1/L$. Then $\\langle x\\rangle = L/2$, $\\langle x^2\\rangle = \\int_0^L x^2/L\\,dx = L^2/3$." },
      { description: "$(\\Delta x)^2 = L^2/3 - L^2/4 = L^2/12$.", latex: "\\Delta x = \\frac{L}{2\\sqrt3}" },
      { description: "Substitute $L=6$.", latex: "\\Delta x = \\frac{6}{2\\sqrt3} = \\sqrt{3} \\approx 1.732" },
    ],
    finalAnswer: "$\\Delta x \\approx 1.732$",
  },
  explanation: {
    correctIdea: "Variance is $\\langle x^2\\rangle$ minus $\\langle x\\rangle^2$, not $\\langle(x-\\langle x\\rangle)\\rangle$ or $\\langle x\\rangle^2$ alone.",
    whyCorrect: "Every point of the interval is equally likely, so the spread about the midpoint is set by the width alone: the variance is $L^2/12$ wherever the interval sits.",
    whyWrong: ["Computing only $\\langle x^2\\rangle=L^2/3$ and reporting $\\sqrt{L^2/3}$ as the answer skips subtracting $\\langle x\\rangle^2$, overestimating the true spread."],
  },
};
