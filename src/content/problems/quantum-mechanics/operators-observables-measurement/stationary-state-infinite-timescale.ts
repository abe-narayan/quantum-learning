import type { ConceptualProblem } from "@/lib/problems/types";

export const stationaryStateInfiniteTimescale: ConceptualProblem = {
  meta: {
    slug: "stationary-state-infinite-timescale",
    title: "A Stationary State and the Energy-Time Bound",
    course: "operators-observables-measurement",
    lesson: "quantum-mechanics/operators-observables-measurement/the-energy-time-uncertainty-relation",
    difficulty: "advanced",
    estimatedMinutes: 7,
    problemType: "conceptual",
    tags: ["energy-time-uncertainty", "stationary-states"],
    prerequisites: ["quantum-mechanics/operators-observables-measurement/the-energy-time-uncertainty-relation"],
  },
  question: {
    type: "conceptual",
    prompt:
      "A system is in an exact energy eigenstate, so $\\Delta E = 0$. In two or three sentences, explain why $\\Delta t_A = \\infty$ for every observable $A$ with nonzero spread $\\Delta A$ and no explicit time dependence, and why this is consistent with the energy-time bound $\\Delta E\\,\\Delta t_A \\geq \\hbar/2$.",
    placeholder: "Explain the consistency between the two facts...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["delta E = 0", "zero energy uncertainty", "energy eigenstate", "zero energy spread", "definite energy", "sharp energy", "exact energy"],
        missingFeedback:
          "The energy side is missing. Say what kind of state this is and what its energy spread comes to.",
      },
      {
        phrases: ["d<A>/dt = 0", "doesn't change", "expectation values constant", "never changes", "never change", "does not evolve", "nothing evolves", "no evolution", "stays the same", "stay the same", "frozen", "time independent", "constant in time", "does not change"],
        missingFeedback:
          "The time-evolution side is missing. Say what such a state does over time, in terms of what happens to the expectation value of an arbitrary observable.",
      },
    ],
    incorrectFeedback: "The two halves have to be joined: the left side of the energy-time bound contains $\\Delta E$, which is zero for such a state, and the denominator of $\\Delta t_A$ is $d\\langle A\\rangle/dt$, which has to be computed directly rather than inferred from the bound.",
    partialFeedback: "Both routes are needed: compute the energy spread, and differentiate an expectation value directly to see what the denominator of $\\Delta t_A$ becomes.",
    modelAnswers: [
      "A stationary state is an energy eigenstate, so its energy uncertainty is zero exactly. It also does not change: d<A>/dt = 0 for every observable, so expectation values are constant and the characteristic time for anything with a nonzero spread to shift is infinite. The bound is then satisfied trivially rather than violated.",
      "With zero energy uncertainty nothing evolves, so no observable's expectation value ever changes and the characteristic time is infinite for every one of them that has a nonzero spread. That is exactly what the energy-time bound predicts, so the two facts agree.",
    ],
  },
  hints: [
    { text: "$\\Delta t_A$ is a ratio. Write down what sits on top and what sits underneath before evaluating either." },
    { text: "Compute the denominator directly for a state whose only time dependence is an overall factor of unit modulus. What happens to every expectation value?" },
    { text: "A ratio with a vanishing denominator has no finite value. Say what that means for the time A takes to shift appreciably, and check it against what the bound predicts from the energy side." },
  ],
  solution: {
    steps: [
      { description: "A stationary state has $\\Delta E=0$ exactly, and every $\\langle A\\rangle$ is time-independent, so $d\\langle A\\rangle/dt=0$ for every observable with no explicit time dependence." },
      { description: "When $\\Delta A\\neq0$, $\\Delta t_A=\\Delta A/|d\\langle A\\rangle/dt|$ then has a zero denominator, giving $\\Delta t_A=\\infty$, consistent with the bound $\\Delta E\\,\\Delta t_A\\ge\\hbar/2$ holding as $0\\times\\infty$, an indeterminate form resolved by the direct physical fact that nothing changes. When $\\Delta A=0$, as for $H$ itself, the ratio is $0/0$ and undefined, although $\\langle A\\rangle$ is still constant." },
    ],
    finalAnswer: "$\\Delta E=0$ and $d\\langle A\\rangle/dt=0$ both hold exactly for a stationary state, giving $\\Delta t_A=\\infty$ for every observable with $\\Delta A\\neq0$, consistent with (rather than violating) the energy-time bound.",
  },
  explanation: {
    correctIdea: "The energy-time relation's extreme limit reproduces an already-known, independently derived fact about stationary states.",
    whyCorrect: "This cross-check between two different derivations (Ehrenfest-based uncertainty and direct stationary-state analysis) is real evidence the theory is self-consistent.",
    whyWrong: ["Treating $\\Delta E\\,\\Delta t_A = 0 \\cdot \\infty$ as a real contradiction misses that this is a standard indeterminate form, correctly resolved by the direct, independent stationary-state calculation rather than by the limit alone."],
  },
};
