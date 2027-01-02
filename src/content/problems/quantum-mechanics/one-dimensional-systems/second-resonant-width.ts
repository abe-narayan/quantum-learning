import type { NumericProblem } from "@/lib/problems/types";

export const secondResonantWidth: NumericProblem = {
  meta: {
    slug: "second-resonant-width",
    title: "The Second Resonant Barrier Width",
    course: "one-dimensional-systems",
    lesson: "quantum-mechanics/one-dimensional-systems/resonant-transmission-through-a-barrier",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["scattering", "barrier", "resonance"],
    prerequisites: ["quantum-mechanics/one-dimensional-systems/resonant-transmission-through-a-barrier"],
  },
  question: {
    type: "numeric",
    prompt: "For $E = 5$ and $V_{0} = 2$ (natural units, $\\hbar = m = 1$), find the second barrier width L $(n = 2)$ at which the transmission is exactly 1.",
    inputHint: "a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 2.5651,
    tolerance: 0.001,
    incorrectFeedback: "The $n$-th resonance occurs at $L = n\\pi/k_2$, with $k_2 = \\sqrt{2(E-V_0)}$. Put $n = 2$.",
    nearMisses: [
      { value: 1.2825, tolerance: 0.002, feedback: "That is the $n = 1$ width. The resonance condition $k_{2}L = n\\pi$ is linear in $n$, so the next one sits at twice this." },
      { value: 3.8477, tolerance: 0.002, feedback: "That is the $n = 3$ width. Count the resonances in order: $n = 2$ comes right after $n = 1$." },
    ],
  },
  hints: [
    { text: "A resonance is where the reflected amplitude cancels itself, which happens when the barrier holds a whole number of half wavelengths." },
    { text: "Write that condition as $k_2L=n\\pi$. The energy and barrier height are the same for both resonances, so $k_2$ does not change between them." },
    { text: "Here $k_2=\\sqrt{2(E-V_0)}=\\sqrt6$, and it is the same for every resonance. With $k_2$ fixed, $L_n$ is linear in $n$, so you can find $L_1$ and double it." },
  ],
  solution: {
    steps: [
      { description: "$k_2L=n\\pi$, so $L_n = n\\pi/k_2$ with $k_2=\\sqrt6\\approx2.4495$, so $L_1\\approx1.2825$ and $L_2=2L_1\\approx2.5651$." },
    ],
    finalAnswer: "$L_2 \\approx 2.5651$",
  },
  explanation: {
    correctIdea: "Transmission is perfect when the barrier holds a whole number of half wavelengths, because the reflections from its two faces then cancel. Each further half wavelength adds the same width.",
    whyCorrect: "Direct consequence of the resonance condition $k_2L = n\\pi$ being linear in $n$.",
    whyWrong: ["Recomputing $k_{2}$ differently for $n = 2$, as if $k_{2}$ depended on $n$, misunderstands that $k_{2}$ is fixed by E and $V_{0}$ alone. Only L changes between resonances."],
  },
};
