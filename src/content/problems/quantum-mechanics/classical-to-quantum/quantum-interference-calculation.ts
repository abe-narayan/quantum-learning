import type { NumericProblem } from "@/lib/problems/types";

export const quantumInterferenceCalculation: NumericProblem = {
  meta: {
    slug: "quantum-interference-calculation",
    title: "Probability From Two Paths 120° Apart",
    course: "classical-to-quantum",
    lesson: "quantum-mechanics/classical-to-quantum/from-classical-to-quantum-probability",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["interference", "probability"],
    prerequisites: ["quantum-mechanics/classical-to-quantum/from-classical-to-quantum-probability"],
  },
  question: {
    type: "numeric",
    prompt:
      "Two paths contribute amplitudes $\\psi_1=0.3$ and $\\psi_2=0.3e^{i2\\pi/3}$. Compute the quantum probability $|\\psi_1+\\psi_2|^2$.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: 0.09,
    tolerance: 0.005,
    incorrectFeedback: "Convert $\\psi_{2}$ to rectangular form first (cos120°=-0.5, sin120°≈0.866), add to $\\psi_{1}$, then square the magnitude of the sum.",
    nearMisses: [
      { value: 0.18, feedback: "0.18 is the classical prediction $|\\psi_1|^2 + |\\psi_2|^2$. The quantum answer adds the cross term $2|\\psi_1||\\psi_2|\\cos(120^\\circ)$, which is negative here and removes half of it." },
      { value: 0.36, feedback: "0.36 is $(0.3 + 0.3)^{2}$, treating the second amplitude as if its phase were zero. At 120° the two amplitudes partly cancel instead." },
      { value: 0.3, feedback: "0.3 is $|\\psi_{1}+\\psi_{2}|$, which here equals the size of each amplitude. It is not yet squared: the probability is $|\\psi_{1}+\\psi_{2}|^{2}$." },
    ],
  },
  hints: [
    { text: "Write $\\psi_{2}$ in the form $a+ib$ using Euler's formula, $e^{i\\theta}=\\cos\\theta+i\\sin\\theta$." },
    { text: "Add $\\psi_{1}$ to it, keeping the real and imaginary parts separate." },
    { text: "The squared magnitude of $a+ib$ is $a^{2}+b^{2}$. Apply this to the sum, not to each amplitude on its own." },
  ],
  solution: {
    steps: [
      { description: "Convert $\\psi_2$ to rectangular form.", latex: "\\begin{aligned} \\psi_2 &= 0.3(\\cos120°+i\\sin120°) \\\\ &\\approx -0.15+0.2598i \\end{aligned}" },
      { description: "Add the two amplitudes.", latex: "\\psi_1+\\psi_2 \\approx 0.15+0.2598i" },
      { description: "Square the magnitude.", latex: "\\begin{aligned} |\\psi_1+\\psi_2|^2 &\\approx 0.15^2+0.2598^2 \\\\ &\\approx 0.09 \\end{aligned}" },
    ],
    finalAnswer: "$\\approx 0.09$",
  },
  explanation: {
    correctIdea: "Amplitudes add as complex numbers before the probability is computed by squaring the magnitude.",
    whyCorrect: "The cross-term formula gives the same result directly: $|\\psi_1|^2+|\\psi_2|^2+2|\\psi_1||\\psi_2|\\cos(120^\\circ) = 0.18 - 0.09 = 0.09$.",
    whyWrong: ["Adding the two probabilities $|\\psi_{1}|^{2}$ and $|\\psi_{2}|^{2}$ directly (0.18) skips the interference cross term entirely: that is the classical prediction, not the quantum one."],
  },
};
