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
        phrases: ["delta E = 0", "zero energy uncertainty", "energy eigenstate", "zero energy spread", "definite energy", "sharp energy", "exact energy", "delta e", "zero times infinity", "0 times infinity", "energy spread", "energy uncertainty", "eigenstate", "energy dispersion"],
        missingFeedback:
          "The energy side is missing. Say what kind of state this is and what its energy spread comes to.",
      },
      {
        phrases: ["d<A>/dt = 0", "doesn't change", "expectation values constant", "never changes", "never change", "does not evolve", "nothing evolves", "no evolution", "stays the same", "stay the same", "frozen", "time independent", "constant in time", "does not change", "zero denominator", "denominator is zero", "denominator vanishes", "rate of change is zero", "rate of change zero", "stationary", "nothing changes", "no change", "never see a change", "forever to see a change", "no expectation value", "never move", "nothing measurable changes", "doesnt evolve", "is constant", "stationarity", "averages are frozen", "averages never move", "just sits", "nothing happens"],
        missingFeedback:
          "The time-evolution side is missing. Say what such a state does over time, in terms of what happens to the expectation value of an arbitrary observable.",
      },
    ],
    incorrectFeedback: "Join the two halves. Write the bound as it stands before any division, with the spread of A and the rate of change of its mean in it, then put in the energy spread of this state.",
    partialFeedback: "Both routes are needed: compute the energy spread, and differentiate an expectation value directly to see what the denominator of $\\Delta t_A$ becomes.",
    modelAnswers: [
      "A stationary state is an energy eigenstate, so its energy uncertainty is zero exactly. It also does not change: d<A>/dt = 0 for every observable, so expectation values are constant and the characteristic time for anything with a nonzero spread to shift is infinite. The bound requires this: with zero energy spread it forces every d<A>/dt to vanish.",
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
      { description: "Before the division the bound reads $\\Delta E\\,\\Delta A\\ge\\tfrac{\\hbar}{2}|d\\langle A\\rangle/dt|$. With $\\Delta E=0$ the left side is zero, so $d\\langle A\\rangle/dt=0$. For $\\Delta A\\neq0$ the time $\\Delta t_A=\\Delta A/|d\\langle A\\rangle/dt|$ is then infinite: the bound does not merely allow this, it requires it. When $\\Delta A=0$, as for $H$ itself, the ratio is $0/0$ and undefined, although $\\langle A\\rangle$ is still constant." },
    ],
    finalAnswer: "$\\Delta E=0$ and $d\\langle A\\rangle/dt=0$ both hold exactly for a stationary state, giving $\\Delta t_A=\\infty$ for every observable with $\\Delta A\\neq0$, consistent with (rather than violating) the energy-time bound.",
  },
  explanation: {
    correctIdea: "With $\\Delta E=0$ the bound forces every $d\\langle A\\rangle/dt$ to vanish. A perfectly sharp energy means no average ever changes, so the time needed to change one is infinite.",
    whyCorrect: "This cross-check between two different derivations (Ehrenfest-based uncertainty and direct stationary-state analysis) is real evidence the theory is self-consistent.",
    whyWrong: ["Reading $\\Delta E\\,\\Delta t_A = 0\\cdot\\infty$ either as a contradiction or as satisfying the bound does not work, because that product is not defined. Use the line before the division, where $\\Delta E=0$ forces $d\\langle A\\rangle/dt=0$."],
  },
};
