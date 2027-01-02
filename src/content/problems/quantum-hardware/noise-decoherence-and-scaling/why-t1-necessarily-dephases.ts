import type { ConceptualProblem } from "@/lib/problems/types";

export const whyT1NecessarilyDephases: ConceptualProblem = {
  meta: {
    slug: "why-t1-necessarily-dephases",
    title: "Why Energy Relaxation Necessarily Disturbs Phase",
    course: "noise-decoherence-and-scaling",
    lesson: "quantum-hardware/noise-decoherence-and-scaling/t1-and-t2-decoherence",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["t1-t2", "conceptual"],
    prerequisites: ["quantum-hardware/noise-decoherence-and-scaling/t1-and-t2-decoherence"],
  },
  question: {
    type: "conceptual",
    prompt: "Explain why a $T_1$ (energy relaxation) process necessarily also disturbs phase coherence, while pure dephasing (its own time constant $T_\\varphi$) need not involve any energy exchange. That asymmetry is what sits behind $T_2 \\leq 2T_1$. Note that $T_2$ is neither mechanism: $1/T_2$ is the total coherence decay rate that the two of them produce together.",
    placeholder: "If a qubit's population changes (energy relaxes), then...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["populations change", "moves probability", "probability moves", "which state the qubit is in", "information about which state", "leaks information", "environment learns which", "environment finds out which", "environment learns", "environment finds out", "environment knows", "environment now knows", "enviroment which now knows", "you learn", "tells the environment", "leaks a photon", "emitted photon", "emitted energy", "changes the populations", "drops from 1 to 0", "drops to 0", "falls to 0", "leaves the excited state", "kills the excited state","1 state empties", "no superposition left", "both states", "which state info", "can tell it was", "clue which", "entangles the qubit with the emitted", "excited amplitude", "both amplitudes", "half and half", "probability of 0 and 1", "records which state", "information about qubit", "transfers a quantum", "also loses the phase", "learns which", "knows the qubit state", "learn it was", "moves population", "basically measured", "product of the populations", "population falls"],
        missingFeedback:
          "Take $T_1$ first. Say what physically changes about the qubit when it relaxes, and what the environment learns as a result.",
      },
      {
        phrases: ["no energy exchange","populations unchanged", "without any energy", "keeps its energy", "dephasing leaves", "dephasing only", "dephasing changes only", "leaves the populations", "dephasing can happen", "no energy lost", "no energy transfer", "no energy goes", "without taking any energy", "no energy", "not need any energy", "need no energy", "without moving energy", "not touch the energy", "populations frozen", "diagonal untouched", "leaves the diagonal", "without changing any population", "stay put", "amounts the same", "messes the link", "frequency jitter", "fluctuations of the frequency", "sigma z", "elastic", "nothing gets exchanged", "nothing exchanged", "probabilities are not changed", "without losing energy", "without losing the energy", "never flips", "without flipping", "populations stay", "probabilities stay", "not exchange energy", "costs no energy", "no energy is exchanged", "without exchanging energy", "no exchange of energy", "nothing is emitted"],
        missingFeedback:
          "Do the direction that does not start from $T_1$: say what a purely phase-randomizing process does, and does not do, to the qubit's energy.",
      },
    ],
    incorrectFeedback: "The relationship runs one way, and the answer has to establish both ends of it. Start from relaxation, where a qubit drops from $|1\\rangle$ to $|0\\rangle$ on its own, and argue why the environment must have registered something, and what that registering does to the relative phase. Then go the other way: describe a process that scrambles phase while leaving both occupancies exactly where they were, and say what it does not have to exchange.",
    partialFeedback: "Good. Now be explicit about the asymmetry: $T_1$ forces some dephasing, but dephasing does not force any $T_1$.",
    modelAnswers: [
      "If the qubit relaxes, the populations change, and the environment ends up holding information about which state the qubit was in. That leaked information destroys the phase relationship too, so T1 necessarily dephases. Pure dephasing is different: it randomizes the phase with no energy exchange at all, populations unchanged. T2 is the total of the two rates, 1/T2 = 1/(2T1) + 1/T_phi, so it can never exceed 2T1.",
      "A T1 event moves probability from one level to the other, and anything that leaks that information also kills coherence. Pure dephasing need not move any probability; there is no energy exchange, which is why phase can decay without relaxation but not the other way round.",
    ],
  },
  hints: [
    { text: "When a qubit relaxes from $|1\\rangle$ to $|0\\rangle$ on its own, with no pulse driving it, something outside has taken the energy, and so registered which state the qubit was in." },
    { text: "Whatever registered it is now correlated with the qubit, and that correlation is exactly what destroys the relative phase between $|0\\rangle$ and $|1\\rangle$." },
    { text: "Now run it backwards: can a process randomise the phase while the two probabilities stay put? If so, does it need to move any energy?" },
  ],
  solution: {
    steps: [
      { description: "A $T_{1}$ process changes the qubit's population (probability of being found in $|0\\rangle$ versus $|1\\rangle$), which requires energy exchange with the environment and necessarily leaks which-state information. That leaked information disturbs phase coherence as a side effect." },
      { description: "A pure-dephasing process, with time constant $T_\\varphi$, can instead leave populations entirely unchanged, only randomizing the relative phase between $|0\\rangle$ and $|1\\rangle$, with no energy exchange required." },
      { description: "$T_{2}$ is neither of those two mechanisms; $1/T_2$ is the total rate at which coherence decays once both act, $1/T_2 = 1/(2T_1) + 1/T_\\varphi$. Because $1/T_\\varphi$ cannot be negative, $1/T_2 \\geq 1/(2T_1)$, which is $T_2 \\leq 2T_1$. The asymmetry ($T_{1}$ implies some dephasing, pure dephasing implies no $T_{1}$) is why the bound is one-sided; the factor of 2 comes from coherence scaling like the square root of a population." },
    ],
    finalAnswer: "$T_1$ (population change) necessarily leaks information that also disturbs phase; pure dephasing ($T_\\varphi$) needs no energy exchange at all. Coherence therefore decays at the summed rate $1/T_2 = 1/(2T_1) + 1/T_\\varphi$, and dropping the non-negative $1/T_\\varphi$ term gives $T_2 \\leq 2T_1$.",
  },
  explanation: {
    correctIdea: "The inequality $T_2 \\leq 2T_1$ comes from a physical asymmetry between relaxation and dephasing, so you don't need to take it as a bare rule.",
    whyCorrect: "A relaxation event means the environment now holds a record of which level the qubit occupied, and any such record destroys the superposition's phase. Phase can be scrambled without moving energy, though, so the implication runs one way only, and that asymmetry is what $T_2 \\leq 2T_1$ encodes.",
    whyWrong: ["Treating relaxation and pure dephasing as two independent, symmetric processes misses the one-directional physical dependency that makes the bound one-sided. A related slip is calling pure dephasing 'the $T_{2}$ process': $T_\\varphi$ is the mechanism, $T_{2}$ is the total the two mechanisms produce together."],
  },
};
