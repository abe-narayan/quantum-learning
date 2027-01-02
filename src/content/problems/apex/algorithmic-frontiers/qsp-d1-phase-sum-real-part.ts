import type { NumericProblem } from "@/lib/problems/types";

export const qspD1PhaseSumRealPart: NumericProblem = {
  meta: {
    slug: "qsp-d1-phase-sum-real-part",
    title: "QSP Degree-1 Closed Form: Real Part of P(x)",
    course: "algorithmic-frontiers",
    lesson: "apex/algorithmic-frontiers/quantum-signal-processing",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["quantum-signal-processing", "phase-sequence"],
    prerequisites: ["apex/algorithmic-frontiers/quantum-signal-processing"],
  },
  question: {
    type: "numeric",
    prompt:
      "A degree-1 QSP phase sequence $(\\phi_0, \\phi_1)$ sandwiching the signal rotation $W(x) = \\begin{pmatrix} x & i\\sqrt{1-x^2} \\\\ i\\sqrt{1-x^2} & x \\end{pmatrix}$ gives $U = e^{i\\phi_0 Z}\\, W(x)\\, e^{i\\phi_1 Z}$, whose (0,0) entry has the exact closed form $P(x) = e^{i(\\phi_0+\\phi_1)}\\, x$. For $\\phi_0 = \\pi/6$ and $\\phi_1 = \\pi/6$, compute $\\operatorname{Re}(P(0.4))$.",
    inputHint: "decimal, 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.2,
    tolerance: 0.001,
    incorrectFeedback:
      "$\\phi_0+\\phi_1 = \\pi/3$, so $e^{i(\\phi_0+\\phi_1)} = \\cos(\\pi/3) + i\\sin(\\pi/3) = 0.5 + i(\\sqrt{3}/2)$. Multiplying by $x = 0.4$ and taking the real part gives $0.4 \\times 0.5$.",
    nearMisses: [
      {
        value: 0.4 * Math.sin(Math.PI / 3),
        feedback:
          "Two slips give this number: taking $\\operatorname{Im}(P(0.4))$, built from the sine of the phase sum, or keeping only one phase, $0.4\\cos(\\pi/6)$. The real part is the cosine of the whole sum $\\phi_0+\\phi_1$.",
      },
      {
        value: 0.4,
        feedback:
          "0.4 is $|P(0.4)|$: the phase factor has unit modulus, so it leaves the magnitude at $x$. The real part is smaller, since $e^{i\\pi/3}$ tilts the value off the real axis.",
      },
    ],
  },
  hints: [
    { text: "Start from the lesson's derived closed form $P(x) = e^{i(\\phi_0+\\phi_1)}\\, x$, valid for any phase choice at $d = 1$." },
    { text: "$\\phi_0 + \\phi_1 = \\pi/6 + \\pi/6 = \\pi/3$." },
    { text: "$x$ is real, so only the real part of the phase factor $e^{i(\\phi_0+\\phi_1)}$ reaches $\\mathrm{Re}(P(x))$. Write the factor as a cosine plus $i$ times a sine and see which piece that is." },
  ],
  solution: {
    steps: [
      { description: "The lesson's degree-1 closed form is $P(x) = e^{i(\\phi_0+\\phi_1)}x$, derived by direct $2\\times 2$ matrix multiplication of $e^{i\\phi_0 Z}W(x)e^{i\\phi_1 Z}$." },
      { description: "With $\\phi_0=\\phi_1=\\pi/6$: $\\phi_0+\\phi_1=\\pi/3$, so $e^{i(\\phi_0+\\phi_1)}=\\cos(\\pi/3)+i\\sin(\\pi/3)=0.5+i(\\sqrt3/2)$." },
      { description: "$\\mathrm{Re}(P(0.4)) = 0.4\\times\\mathrm{Re}(e^{i\\pi/3}) = 0.4\\times0.5 = 0.2$." },
    ],
    finalAnswer: "$\\operatorname{Re}(P(0.4)) = 0.200$",
  },
  explanation: {
    correctIdea: "For $d = 1$, tuning the phases only ever multiplies the underlying shape $x$ by an overall unit-modulus complex phase $e^{i(\\phi_0+\\phi_1)}$. It never turns $x$ into a different real shape.",
    whyCorrect: "This is the direct payoff of the lesson's fully symbolic derivation: the (0,0) entry factors exactly as a phase times x, so its real part is just x times the cosine of the phase sum.",
    whyWrong: ["Forgetting to take only the real part (reporting the full complex magnitude, $|P(0.4)| = 0.4$, instead) misses that $\\phi_0+\\phi_1=\\pi/3$ is not a multiple of $\\pi$, so $P(0.4)$ is complex, not real."],
  },
};
