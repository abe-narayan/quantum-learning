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
      "For $|\\psi\\rangle=\\frac{1}{\\sqrt2}(|0\\rangle+e^{i\\varphi}|1\\rangle)$ with $\\varphi=\\pi$, find $P(+)$.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: 0,
    tolerance: 0.01,
    incorrectFeedback: "$\\cos(\\pi) = -1$. Substitute into $(1+\\cos\\varphi)/2$.",
    nearMisses: [
      { value: 1, feedback: "1 is $P(-)$. At $\\varphi = \\pi$ the state is $|-\\rangle$, so all the weight sits on the other X-basis outcome." },
      { value: 0.5, feedback: "0.5 is the $\\varphi = \\pi/2$ case, where the interference term drops out. At $\\varphi = \\pi$ the term is at its most negative and cancels the 1 entirely." },
    ],
  },
  hints: [
    { text: "At $\\varphi=\\pi$ the phase factor is nothing but a sign flip, so first ask what $\\tfrac{1}{\\sqrt2}(|0\\rangle-|1\\rangle)$ is already called in the $X$ basis." },
    { text: "Write $\\langle+|$ in the computational basis and take its overlap with that state term by term." },
    { text: "The two terms of the overlap come out equal in size and opposite in sign. Settle what that does to their sum before you square anything." },
  ],
  solution: {
    steps: [
      { description: "Substitute $\\cos(\\pi)=-1$.", latex: "P(+) = \\frac{1+(-1)}{2} = 0" },
    ],
    finalAnswer: "$P(+) = 0$",
  },
  explanation: {
    correctIdea: "At $\\varphi = \\pi$, the interference is fully destructive in the $|+\\rangle$ direction: the state is $|-\\rangle$.",
    whyCorrect: "$1/\\sqrt{2}(|0\\rangle  -|1\\rangle)$ is exactly $|-\\rangle$, which has zero overlap with $|+\\rangle$ by orthogonality.",
    whyWrong: ["Answering 0.5 would be the 'no interference' case $(\\varphi = \\pi/2)$, not the fully destructive case."],
  },
};
