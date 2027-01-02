import type { ConceptualProblem } from "@/lib/problems/types";

export const equatorStatesSameThetaDifferentPhi: ConceptualProblem = {
  meta: {
    slug: "equator-states-same-theta-different-phi",
    title: "What Distinguishes Two Equator States?",
    course: "qubits-and-quantum-states",
    lesson: "quantum-computing/qubits-and-quantum-states/the-bloch-sphere",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "conceptual",
    tags: ["bloch-sphere", "phase", "measurement"],
    prerequisites: ["quantum-computing/qubits-and-quantum-states/the-bloch-sphere"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Take two different points on the Bloch sphere's equator $(\\theta = \\pi/2)$. What is the same for the two states, and what physically differs between them?",
    placeholder: "All equator states share...",
  },
  answer: {
    type: "conceptual",
    // "No relative phase difference" must not read as "a different phase".
    asWritten: ["phase"],
    requiredConceptGroups: [
      {
        phrases: ["equal probability", "50/50", "same probability", "p(0)=p(1)", "same probabilities", "equally likely", "same measurement statistics", "same statistics", "same measurement probabilities", "same measurement outcomes", "even split", "50 percent", "half the time", "same chance", "same odds", "equal odds", "equal chance", "one half for both", "look identical", "looks identical", "same probabilties", "amplitudes is the same", "50 50", "half and half", "share the odds", "agree on the z", "z probabilities", "z measurement", "same populations", "populations are equal", "half each", "half chance", "half zero half one", "coin flip", "|alpha|^2=|beta|^2", "equal for both", "same size", "same probability to", "same is probability", "identical computational", "chances so those match"],
        missingFeedback:
          "The question asks for two things. Say what every equator state has in common, in terms of what a computational-basis measurement would give.",
      },
      {
        phrases: ["relative phase", "relative phase difference", "a phase difference", "phase angle", "differ in phase", "differs in phase", "differ in their phase", "the phase between", "azimuthal angle", "phase of the second amplitude", "longitude", "azimuth", "different phi", "phi is different", "differ in phi", "the angle phi", "phi differs", "phi is free", "varphi","different phase", "angle around the equator", "not the phase", "only the phase", "differ by a phase", "what changes is the angle", "rotated compared", "around the equator", "around the middle", "different directions", "different spots", "different places around"],
        missingFeedback:
          "You have said what they share. Now say what actually distinguishes two equator points, given that latitude is the same for both.",
      },
    ],
    incorrectFeedback:
      "The equator points are not 'the same state up to a global factor'. Split the two angles: say which measurable quantity $\\theta$ pins down, and what changes as you travel round the equator that a computational-basis measurement cannot see.",
    partialFeedback: "Cover both halves: what stays the same across the equator, and what changes.",
    modelAnswers: [
      "What stays the same is the measurement probabilities: every equator state gives 50/50 in the computational basis, because theta fixes those. What differs is the relative phase between the two amplitudes, the azimuthal angle phi.",
      "All equator points have the same probability of 0 and 1, P(0)=P(1)=1/2. They differ in phase: the angle phi is the phase difference between the |0> and |1> components, and that is a real physical difference.",
    ],
  },
  hints: [
    { text: "Write a general Bloch-sphere state in terms of its two angles, then set the polar angle to $\\pi/2$ and see what survives." },
    { text: "Compute the computational-basis probabilities for that state. Which of the two angles do they involve?" },
    { text: "The other angle has not disappeared from the state. Say what it does to the two amplitudes, and name a measurement that would notice." },
  ],
  solution: {
    steps: [
      {
        description:
          "Every equator point shares the same $\\theta = \\pi/2$, so every equator state gives the exact same computational-basis measurement probabilities: $P(0) = P(1) = 1/2$.",
      },
      {
        description:
          "Equator points differ in $\\varphi$, the relative phase between the $|0\\rangle$ and $|1\\rangle$ components. It is invisible to a direct computational-basis measurement but physically real, showing up once gates or a different measurement basis are involved.",
      },
    ],
    finalAnswer: "Same: measurement probabilities ($P(0) = P(1) = 1/2$, fixed by $\\theta$). Different: relative phase $\\varphi$.",
  },
  explanation: {
    correctIdea: "$\\theta$ (latitude) controls the computational-basis statistics; $\\varphi$ (longitude) is the relative phase, a real physical difference that a computational-basis measurement cannot see.",
    whyCorrect: "This is why $|+\\rangle$ and $|-\\rangle$ (both equator, $\\varphi$ differing by $\\pi$) give identical 50/50 outcomes when measured directly, yet behave completely differently once a Hadamard gate is applied to them.",
    whyWrong: [
      "Claiming two equator states are 'the same state' because they give the same measurement probabilities ignores that $\\varphi$ is still a real, physically distinguishable difference, just not one a computational-basis measurement alone reveals.",
    ],
  },
};
