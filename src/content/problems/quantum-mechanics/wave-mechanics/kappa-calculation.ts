import type { NumericProblem } from "@/lib/problems/types";

export const kappaCalculation: NumericProblem = {
  meta: {
    slug: "kappa-calculation",
    title: "The Decay Constant Inside a Barrier",
    course: "wave-mechanics",
    lesson: "quantum-mechanics/wave-mechanics/tunneling-and-the-finite-barrier",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["tunneling", "barrier"],
    prerequisites: ["quantum-mechanics/wave-mechanics/tunneling-and-the-finite-barrier"],
  },
  question: {
    type: "numeric",
    prompt: "A particle with energy $E = 6$ approaches a barrier of height $V_0 = 10$ (natural units, $\\hbar = m = 1$). Find the decay constant $\\kappa$ that governs the wavefunction's exponential decay inside the barrier.",
    inputHint: "a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 2.828427,
    tolerance: 0.001,
    incorrectFeedback: "$\\kappa = \\sqrt{2m(V_0-E)}/\\hbar$. With $\\hbar=m=1$, this is just $\\sqrt{2(V_0-E)}$.",
    nearMisses: [
      { value: 2, feedback: "2 is $\\sqrt{V_{0}-E}$, missing the factor of 2 inside the root that comes from $2m/\\hbar^{2}$." },
      { value: 4, feedback: "4 is the energy deficit $V_{0} - E$, which is only the input to $\\kappa$. Solve $\\hbar^{2}\\kappa^{2}/(2m) = V_{0} - E$ for $\\kappa$." },
      { value: Math.sqrt(32), tolerance: 0.005, feedback: "That uses $V_{0} + E$. Inside a barrier the decay constant is set by how far the energy falls short, $V_{0} - E$." },
    ],
  },
  hints: [
    { text: "Start from the free-particle relation $E = \\hbar^2k^2/(2m)$. Inside the barrier the kinetic energy $E - V_0$ is negative, so ask what that does to $k$." },
    { text: "$k$ becomes imaginary, $k = i\\kappa$, and the wave decays. Then $\\hbar^2\\kappa^2/(2m) = V_0 - E$, the energy deficit." },
    { text: "Solve for $\\kappa$ with $\\hbar = m = 1$: the deficit first, then the factor of 2, then the root. Stopping before the root leaves $\\kappa^2$." },
  ],
  solution: {
    steps: [
      { description: "$V_0-E = 10-6 = 4$." },
      { description: "$\\kappa = \\sqrt{2\\times4} = \\sqrt8 \\approx 2.828$." },
    ],
    finalAnswer: "$\\kappa \\approx 2.828$",
  },
  explanation: {
    correctIdea: "The decay constant inside a classically forbidden region depends on the energy deficit $V_{0}-E$, not on $V_{0}$ or $E$ alone.",
    whyCorrect: "Direct substitution into the derived formula for $\\kappa$.",
    whyWrong: ["Using $V_{0}+E$ instead of $V_{0}-E$, or forgetting the factor of 2 inside the square root, both give the wrong decay rate."],
  },
};
