import type { NumericProblem } from "@/lib/problems/types";

export const barrierTransmissionCalculation: NumericProblem = {
  meta: {
    slug: "barrier-transmission-calculation",
    title: "Transmission Through an Off-Resonance Barrier",
    course: "one-dimensional-systems",
    lesson: "quantum-mechanics/one-dimensional-systems/resonant-transmission-through-a-barrier",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["scattering", "barrier", "resonance"],
    prerequisites: ["quantum-mechanics/one-dimensional-systems/resonant-transmission-through-a-barrier"],
  },
  question: {
    type: "numeric",
    prompt: "For $E = 6$, $V_{0} = 3$, and barrier width $L = 1$ (natural units, $\\hbar = m = 1$), find the transmission probability T.",
    inputHint: "a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.95156,
    tolerance: 0.0005,
    incorrectFeedback: "Compute $k_2=\\sqrt{2(E-V_0)}$ first, then $T = \\left[1 + \\dfrac{V_0^2\\sin^2(k_2L)}{4E(E-V_0)}\\right]^{-1}$.",
    nearMisses: [
      { value: 0.0484, tolerance: 0.001, feedback: "That is $R = 1 - T$, the reflection probability. The question asks for transmission." },
      { value: 1, feedback: "$T = 1$ happens only on resonance, where $\\sin(k_{2}L)$ vanishes. Here $k_{2}L \\approx 2.45$ radians, so the sine is nowhere near zero and a little flux reflects. A sine taken in degrees also gives a value that rounds to 1." },
    ],
  },
  hints: [
    { text: "The energy sits above the barrier top here, so the wavenumber inside the barrier is real and transmission oscillates with the width instead of decaying. Start with that inside wavenumber." },
    { text: "The kinetic energy inside the barrier is $E-V_0$, so $k_2=\\sqrt{2(E-V_0)}$. Then form the barrier's phase: that wavenumber times the width." },
    { text: "Use $T=\\left[1+\\dfrac{V_0^2\\sin^2(k_2L)}{4E(E-V_0)}\\right]^{-1}$, taking the sine of the phase in radians, not degrees." },
  ],
  solution: {
    steps: [
      { description: "$k_2=\\sqrt6\\approx2.4495$, $\\sin(k_2\\cdot1)\\approx\\sin(2.4495)\\approx0.6382$." },
      { description: "$T = \\left[1+\\dfrac{9\\times0.6382^2}{4\\times6\\times3}\\right]^{-1} \\approx 0.9516$." },
    ],
    finalAnswer: "$T \\approx 0.9516$",
  },
  explanation: {
    correctIdea: "Here $E$ is twice $V_0$, so $T$ cannot fall below $8/9 \\approx 0.889$ however wide the barrier is. At $L = 1$ it is $0.952$, and it reaches $1$ only when $k_2L$ is a multiple of $\\pi$.",
    whyCorrect: "Direct substitution into the derived closed-form formula.",
    whyWrong: ["Using the $E < V_{0}$ tunneling formula (exponential decay) instead of this $E > V_{0}$ formula would give a qualitatively wrong, and much smaller, answer. The physics differs between the two regimes."],
  },
};
