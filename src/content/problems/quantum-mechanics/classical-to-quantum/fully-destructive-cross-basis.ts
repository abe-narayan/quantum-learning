import type { NumericProblem } from "@/lib/problems/types";

export const fullyDestructiveCrossBasis: NumericProblem = {
  meta: {
    slug: "fully-destructive-cross-basis",
    title: "A Phase of π, Measured in the X Basis",
    course: "classical-to-quantum",
    lesson: "quantum-mechanics/classical-to-quantum/superposition-interference-and-phase",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["interference", "superposition"],
    prerequisites: ["quantum-mechanics/classical-to-quantum/superposition-interference-and-phase"],
  },
  question: {
    type: "numeric",
    prompt:
      "For $|\\psi\\rangle=\\frac{1}{\\sqrt2}(|0\\rangle+e^{i\\varphi}|1\\rangle)$ with $\\varphi=\\pi$, find $P(+)$, the probability of the outcome $|+\\rangle=\\frac{1}{\\sqrt2}(|0\\rangle+|1\\rangle)$.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: 0,
    tolerance: 0.01,
    incorrectFeedback: "Write the state at $\\varphi=\\pi$, where $e^{i\\varphi}=-1$, and take its overlap with $|+\\rangle$ term by term.",
    nearMisses: [
      { value: 1, feedback: "1 comes from adding the two terms of the overlap as if both were positive, or from $(1-\\cos\\varphi)/2$, which belongs to the other outcome. At $\\varphi = \\pi$ the factor $e^{i\\varphi}$ in front of $|1\\rangle$ is $-1$." },
      { value: 0.5, feedback: "0.5 is $\\tfrac14+\\tfrac14$: the two terms of the overlap squared separately. Add the two terms first, with their signs, then square the size of the sum." },
    ],
  },
  hints: [
    { text: "At $\\varphi=\\pi$ the phase factor is nothing but a sign flip, so first ask what $\\tfrac{1}{\\sqrt2}(|0\\rangle-|1\\rangle)$ is already called in the $X$ basis." },
    { text: "Write $\\langle+|$ in the computational basis and take its overlap with that state term by term." },
    { text: "Each term is one factor of $1/\\sqrt2$ from $|+\\rangle$ times one from $|\\psi\\rangle$, and the second term carries the sign of $e^{i\\pi}$. Add the two terms before you square anything." },
  ],
  solution: {
    steps: [
      { description: "Take the overlap term by term, using $e^{i\\pi}=-1$.", latex: "\\langle+|\\psi\\rangle = \\tfrac12\\left(1+e^{i\\pi}\\right) = \\tfrac12(1-1) = 0" },
      { description: "Square its modulus.", latex: "P(+) = |0|^2 = 0" },
    ],
    finalAnswer: "$P(+) = 0$",
  },
  explanation: {
    correctIdea: "At $\\varphi = \\pi$, the interference is fully destructive in the $|+\\rangle$ direction: the state is $|-\\rangle$.",
    whyCorrect: "$1/\\sqrt{2}(|0\\rangle  -|1\\rangle)$ is exactly $|-\\rangle$, which has zero overlap with $|+\\rangle$ by orthogonality.",
    whyWrong: ["Answering 0.5 would be the 'no interference' case $(\\varphi = \\pi/2)$, not the fully destructive case."],
  },
};
