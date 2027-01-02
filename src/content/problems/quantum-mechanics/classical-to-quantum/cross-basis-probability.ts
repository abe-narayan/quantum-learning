import type { NumericProblem } from "@/lib/problems/types";

export const crossBasisProbability: NumericProblem = {
  meta: {
    slug: "cross-basis-probability",
    title: "A Cross-Basis Measurement Probability",
    course: "classical-to-quantum",
    lesson: "quantum-mechanics/classical-to-quantum/superposition-interference-and-phase",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["interference", "superposition"],
    prerequisites: ["quantum-mechanics/classical-to-quantum/superposition-interference-and-phase"],
  },
  question: {
    type: "numeric",
    prompt:
      "For $|\\psi\\rangle=\\frac{1}{\\sqrt2}(|0\\rangle+e^{i\\varphi}|1\\rangle)$ with $\\varphi=\\pi/3$, compute $P(+)=|\\langle+|\\psi\\rangle|^2$, where $|+\\rangle=\\frac{1}{\\sqrt2}(|0\\rangle+|1\\rangle)$, by expanding the overlap yourself.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: 0.75,
    tolerance: 0.01,
    incorrectFeedback: "The overlap $\\langle +|\\psi\\rangle$ is a complex number, and its squared modulus is not the square of its real part alone. Write $\\langle +|$ out in the computational basis, take the inner product term by term, then multiply the result by its own conjugate.",
    nearMisses: [
      { value: 0.25, feedback: "0.25 is $P(-)$, which uses $(1 -\\cos \\varphi)/2$. The two outcomes sum to 1; check which sign the $|+\\rangle$ overlap carries." },
      { value: 0.5, feedback: "0.5 is $\\tfrac14+\\tfrac14$: the two terms of the overlap squared separately, with the cross terms left out. Add the two terms first, then take the squared modulus of the sum." },
      { value: Math.PI / 3, tolerance: 0.01, feedback: "$\\pi/3$ is the angle itself, not a probability. The angle enters only through the exponential, and the conjugate product converts it into a cosine." },
    ],
  },
  hints: [
    { text: "$P(+)$ is the squared overlap of the state with $|+\\rangle$, so nothing can be substituted until $\\langle+|$ is written out in the computational basis." },
    { text: "Form $\\langle+|\\psi\\rangle$ term by term. Each surviving term picks up one factor of $1/\\sqrt2$ from $|+\\rangle$ and one from $|\\psi\\rangle$." },
    { text: "The overlap is complex, so its squared modulus is that number times its own conjugate. Expanding that product is where a cosine of $\\varphi$ appears." },
  ],
  solution: {
    steps: [
      { description: "Write $\\langle+| = \\tfrac{1}{\\sqrt2}(\\langle0|+\\langle1|)$ and take the overlap term by term.", latex: "\\langle+|\\psi\\rangle = \\tfrac12\\left(1+e^{i\\varphi}\\right)" },
      { description: "Multiply by the conjugate to get the squared modulus; the two cross terms combine into a cosine.", latex: "\\begin{aligned} |\\langle+|\\psi\\rangle|^2 &= \\tfrac14\\left(1+e^{i\\varphi}\\right)\\left(1+e^{-i\\varphi}\\right) \\\\ &= \\frac{1+\\cos\\varphi}{2} \\end{aligned}" },
      { description: "Only now substitute $\\varphi=\\pi/3$, for which the cosine is $0.5$.", latex: "P(+) = \\frac{1+0.5}{2} = 0.75" },
    ],
    finalAnswer: "$P(+) = 0.75$",
  },
  explanation: {
    correctIdea: "The two basis amplitudes add before the sum is squared, and their cross term, proportional to $\\cos\\varphi$, lifts $P(+)$ above one half.",
    whyCorrect: "Expanding $(1+e^{i\\varphi})(1+e^{-i\\varphi})$ leaves $2+2\\cos\\varphi$, so the cosine is not an extra ingredient: it is what the conjugate product of the two amplitudes reduces to. At $\\varphi=\\pi/3$ that term is positive, so the $|+\\rangle$ outcome beats an even split.",
    whyWrong: ["Using $\\varphi$ itself instead of $\\cos(\\varphi)$ in the formula is a common substitution error."],
  },
};
