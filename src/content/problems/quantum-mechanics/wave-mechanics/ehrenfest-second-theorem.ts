import type { ConceptualProblem } from "@/lib/problems/types";

export const ehrenfestSecondTheorem: ConceptualProblem = {
  meta: {
    slug: "ehrenfest-second-theorem",
    title: "Ehrenfest's Theorem for Momentum",
    course: "wave-mechanics",
    lesson: "quantum-mechanics/wave-mechanics/wave-packet-dynamics-and-dispersion",
    difficulty: "intermediate",
    estimatedMinutes: 8,
    problemType: "conceptual",
    tags: ["ehrenfest-theorem", "momentum"],
    prerequisites: ["quantum-mechanics/wave-mechanics/wave-packet-dynamics-and-dispersion"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Using the general Ehrenfest identity $d\\langle A\\rangle/dt = (i/\\hbar)\\langle[H,A]\\rangle$, and the fact that $[V(x),p]$ does not vanish in general, explain in one or two sentences what $d\\langle p\\rangle/dt$ should physically represent for a particle in a potential $V(x)$.",
    placeholder: "Explain what Ehrenfest's theorem predicts for momentum...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["force", "-dV/dx", "negative gradient", "minus the gradient", "minus derivative", "minus the derivative", "minus the slope", "slope", "potential gradient", "potential is pushing", "gives the push", "newton"],
        missingFeedback:
          "Work out what the commutator with the potential gives you, and say what familiar physical quantity the right-hand side turns out to be.",
      },
      {
        // What it holds for. Without this, "every single measurement follows
        // Newton" would pass.
        phrases: ["average", "mean", "expectation value", "expectation of", "statistically", "classical equation of motion", "<F>"],
        anchors: {
          "<F>": "The force written inside angle brackets; it strips to one letter, so it is matched raw.",
        },
        missingFeedback:
          "You have identified the quantity. Now be careful to say what the equation holds for, rather than claiming too much.",
      },
    ],
    incorrectFeedback: "$d\\langle p\\rangle/dt$ does not vanish in general, only in special cases such as a free particle. You were told the commutator does not vanish, so evaluate it and then say what physical quantity the result is.",
    partialFeedback: "Half of it is there. The other half is the identification: which classical equation of motion this reproduces, and whether it holds for individual measurements or only for the means.",
    modelAnswers: [
      "It comes out as the expectation value of -dV/dx, which is the classical force. So the average momentum changes at the rate given by the average force: the mean momentum obeys Newton's second law with the force averaged over the packet, even though the underlying dynamics is fully quantum.",
      "It represents the average force on the particle, the negative gradient of the potential. Ehrenfest's theorem says the average momentum follows the classical equation of motion with that averaged force.",
    ],
  },
  hints: [
    { text: "Set $A = p$ in the identity you were given, so the whole problem reduces to evaluating one commutator: $[H,p]$." },
    { text: "Only the potential piece of H fails to commute with p. Act with [V,p] on a wavefunction and let the product rule do the work." },
    { text: "You are left with something proportional to the slope of V. Read the finished equation aloud and compare it with the equation of motion you would write for a classical particle in the same V." },
  ],
  solution: {
    steps: [
      { description: "$\\dfrac{d\\langle p\\rangle}{dt} = \\left\\langle -\\dfrac{dV}{dx}\\right\\rangle$: the expectation value of the classical force." },
      { description: "This is Newton's second law with the force averaged over the packet; it describes expectation values, not individual trajectories." },
    ],
    finalAnswer: "$d\\langle p\\rangle/dt = \\langle -dV/dx\\rangle$, the expectation value of the classical force. The mean momentum obeys Newton's second law with the averaged force.",
  },
  explanation: {
    correctIdea: "Ehrenfest's theorem shows that quantum mechanical expectation values follow classical-looking equations of motion, even though the underlying dynamics is fully quantum.",
    whyCorrect: "This is the direct momentum analogue of $d\\langle x\\rangle/dt=\\langle p\\rangle/m$, both following from the same general identity.",
    whyWrong: ["Saying momentum is conserved in any potential is wrong. It is conserved ($d\\langle p\\rangle/dt=0$) only when the expectation of -dV/dx vanishes, for example when $V(x)$ is uniform."],
  },
};
