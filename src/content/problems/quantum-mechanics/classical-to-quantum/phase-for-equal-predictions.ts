import type { NumericProblem } from "@/lib/problems/types";

export const phaseForEqualPredictions: NumericProblem = {
  meta: {
    slug: "phase-for-equal-predictions",
    title: "Where Quantum and Classical Predictions Agree",
    course: "classical-to-quantum",
    lesson: "quantum-mechanics/classical-to-quantum/why-complex-amplitudes",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["complex-amplitudes", "interference"],
    prerequisites: ["quantum-mechanics/classical-to-quantum/why-complex-amplitudes"],
  },
  question: {
    type: "numeric",
    prompt:
      "For equal-magnitude amplitudes $\\psi_1=0.4$ and $\\psi_2=0.4e^{i\\theta}$, find the value of $\\theta$ in $(0,\\pi)$ where the quantum and classical predictions coincide, as a multiple of $\\pi$ (e.g. enter 0.25 for $\\theta=\\pi/4$). The quantum prediction is $|\\psi_1+\\psi_2|^2$ and the classical one is $|\\psi_1|^2+|\\psi_2|^2$.",
    inputHint: "as a decimal multiple of π",
  },
  answer: {
    type: "numeric",
    value: 0.5,
    tolerance: 0.02,
    incorrectFeedback: "The cross term is proportional to $\\cos(\\theta)$. Find where $\\cos(\\theta) = 0$ in that range.",
    nearMisses: [
      { value: 1, feedback: "$\\theta = \\pi$ is where the cross term is most negative, giving fully destructive interference. The predictions agree where the cross term vanishes, not where it is extreme." },
      { value: 0, feedback: "$\\theta = 0$ is fully constructive, the largest possible disagreement with the classical prediction. Look for where the cosine crosses zero instead." },
    ],
  },
  hints: [
    { text: "The quantum and classical predictions differ only by the cross term, proportional to $\\cos(\\theta)$." },
    { text: "They coincide exactly when the cross term is zero." },
    { text: "Solve $\\cos(\\theta) = 0$ on the open interval $(0,\\pi)$: exactly one angle there qualifies. Then write it as a multiple of $\\pi$, which is the form the input box wants." },
  ],
  solution: {
    steps: [
      { description: "Expand the quantum prediction. It is the classical one plus a cross term.", latex: "|\\psi_1+\\psi_2|^2 = |\\psi_1|^2+|\\psi_2|^2+2(0.4)(0.4)\\cos\\theta" },
      { description: "The two agree exactly when the cross term $0.32\\cos\\theta$ vanishes, that is when $\\cos\\theta=0$." },
      { description: "Within $(0,\\pi)$, that happens at $\\theta=\\pi/2$." },
    ],
    finalAnswer: "$\\theta = \\pi/2$ (i.e. $0.5\\pi$)",
  },
  explanation: {
    correctIdea: "The interference term is what separates the quantum and classical predictions, and it's proportional to $\\cos(\\theta)$.",
    whyCorrect: "At $\\theta = \\pi/2$, $\\cos(\\theta) = 0$, so the cross term vanishes and both predictions equal $|\\psi_{1}|^{2}+|\\psi_{2}|^{2}$ exactly.",
    whyWrong: ["$\\theta = 0$ and $\\theta = \\pi$ are the extremes (fully constructive/destructive), not where the two predictions agree."],
  },
};
