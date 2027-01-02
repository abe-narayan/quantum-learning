import type { NumericProblem } from "@/lib/problems/types";

export const stepScatteringCalculation: NumericProblem = {
  meta: {
    slug: "step-scattering-calculation",
    title: "Reflection and Transmission at a Step",
    course: "one-dimensional-systems",
    lesson: "quantum-mechanics/one-dimensional-systems/scattering-off-a-step-potential",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["scattering", "step-potential"],
    prerequisites: ["quantum-mechanics/one-dimensional-systems/scattering-off-a-step-potential"],
  },
  question: {
    type: "numeric",
    prompt: "For $E = 8$ and step height $V_{0} = 2$ (natural units, $\\hbar = m = 1$), find the reflection probability R.",
    inputHint: "a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.005155,
    tolerance: 0.0005,
    incorrectFeedback: "Compute $k_1=\\sqrt{2E}$, $k_2=\\sqrt{2(E-V_0)}$, then $R=((k_1-k_2)/(k_1+k_2))^2$.",
    nearMisses: [
      { value: 0.0718, tolerance: 0.001, feedback: "That is the amplitude ratio $(k_{1}-k_{2})/(k_{1}+k_{2})$. The reflection probability squares it." },
      { value: 0.994845, tolerance: 0.001, feedback: "That is the transmission probability $T = 1 - R$. The question asks for the reflected share." },
      { value: 0, feedback: "A step still reflects even when E exceeds $V_{0}$: the wavenumber changes discontinuously, and that mismatch alone produces reflection. Only $k_{1} = k_{2}$ would give zero." },
    ],
  },
  hints: [
    { text: "With $E$ above the step, nothing is trapped anywhere. The reflection comes purely from the mismatch between the wavenumbers on the two sides." },
    { text: "On each side the wavenumber is $k=\\sqrt{2(E-V)}$, with $V$ the potential on that side. Compute both, then form their difference over their sum." },
    { text: "That ratio is a reflected amplitude, not a probability. The probability of reflection is the squared size of the reflected amplitude." },
  ],
  solution: {
    steps: [
      { description: "$k_1=\\sqrt{16}=4$, $k_2=\\sqrt{12}\\approx3.4641$." },
      { description: "$R = \\left(\\dfrac{4-3.4641}{4+3.4641}\\right)^{\\!2}$ $\\approx (0.0718)^2$ $\\approx 0.00515$." },
    ],
    finalAnswer: "$R \\approx 0.00515$",
  },
  explanation: {
    correctIdea: "The wavelength changes abruptly at the step, and that mismatch reflects part of the wave even though the energy is above the step: about half a percent here.",
    whyCorrect: "Direct substitution into the derived closed-form formula.",
    whyWrong: ["Forgetting to square the ratio (using $(k_{1}-k_{2})/(k_{1}+k_{2})$ directly as R) gives a much larger, wrong number, since R is defined via the squared amplitude ratio."],
  },
};
