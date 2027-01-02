import type { ConceptualProblem } from "@/lib/problems/types";

export const whyPhaseEstimationNeedsKnownEigenstate: ConceptualProblem = {
  meta: {
    slug: "why-phase-estimation-needs-known-eigenstate",
    title: "Why Phase Estimation Requires a Known Eigenstate",
    course: "quantum-algorithms-i",
    lesson: "quantum-computing/quantum-algorithms-i/quantum-phase-estimation",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["phase-estimation", "scope"],
    prerequisites: ["quantum-computing/quantum-algorithms-i/quantum-phase-estimation"],
  },
  question: {
    type: "conceptual",
    prompt: "Explain why phase estimation's derivation specifically requires the input state to already be an eigenstate of U, and what would go wrong if you fed it an arbitrary (non-eigenstate) input.",
    placeholder: "Think about what happens to the second register when a power of U is applied to it...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["eigenvalue", "eigenphase", "single phase", "one phase", "single number", "phase to pull out", "factors out", "factor out", "e^{2", "e^(2", "overall phase", "just a number", "just multiplies", "scalar", "picks up a phase", "only gives a phase", "only gives phase", "changes the state", "instead of one", "kickback", "kick back", "no single phase", "number in front", "number stuck in front", "phase times", "only a phase", "just a phase", "only get a phase", "just spins", "stays the same", "stays same", "doesnt move the state"],
        missingFeedback:
          "Look at the step where U raised to a power hits the second register. Say what that step needs to be able to pull out of the state, and why an eigenstate is what makes it possible.",
      },
      // "no single phase", "multiple eigenvalues" and "different eigenphases"
      // each contain a phrase from the first group, so naming only the failure
      // mode satisfied both groups.
      {
        phrases: ["superposition of eigenstates", "superposition of several", "superposition over several", "several eigenstates", "multiple eigenstates", "combination of eigenstates", "mixture of phases", "mixture of estimates", "several different phase", "different phases", "own phase", "many phases", "linear combination", "sum of eigenstates", "each eigenstate", "each component", "entangle", "mix of eigenstates", "mix of eigenvectors", "into eigenvectors", "mix of all the phases", "mix of phases", "several phases", "one of several", "superposition of eigenvectors", "sum of eigenvectors", "combination of eigenvectors", "several eigenvectors", "sum of many eigenstate", "sum c_k", "random one", "random phase", "random between", "random answer", "random result", "at random", "randomly", "sampled", "samples", "born rule", "spread of estimates", "spread over", "mixed state", "different one", "different answers", "mixed with"],
        missingFeedback:
          "Now say what an arbitrary input is instead, and what the output register does as a result.",
      },
    ],
    incorrectFeedback: "Split the arbitrary input into pieces that U treats simply, then ask what the algorithm tries to read out and whether that readout is still well defined.",
    partialFeedback: "Now name the step of the derivation that assumed the input was special, and say what replaces the clean readout when it is not.",
    modelAnswers: [
      "The derivation pulls a single phase out of U raised to a power acting on the second register, which only works if that register holds an eigenstate with one eigenvalue. Feed it something else and it is a superposition of eigenstates, each with its own phase, so you get a mixture of estimates instead of one clean number.",
      "Phase estimation needs one eigenphase to read out. An arbitrary input is a combination of eigenstates with several different phases, so the output register ends up spread over several answers rather than peaking at one.",
    ],
  },
  hints: [
    { text: "Find the step in the derivation where applying $U^{\\text{power}}$ leaves the input register unchanged apart from an overall factor. What property of the input makes that possible?" },
    { text: "Now expand an arbitrary input in the eigenbasis of $U$. How does $U^{\\text{power}}$ act on each term?" },
    { text: "Ask what the precision register is correlated with at the end. Is there one well-defined quantity for it to record?" },
  ],
  solution: {
    steps: [
      { description: "The derivation relies on $U^{\\text{power}}|\\psi\\rangle=e^{2\\pi i\\varphi\\cdot\\text{power}}|\\psi\\rangle$: a single number factoring out, with the state's direction unchanged." },
      { description: "For a general input (a superposition of eigenstates with different eigenphases), each component would pick up its own distinct phase." },
      { description: "The two registers would then end up entangled, one branch for each eigenstate, each pairing it with its own phase estimate. The precision register holds no single well-defined answer." },
    ],
    finalAnswer: "A non-eigenstate input has no single eigenphase to read out. The circuit would produce a mixture of estimates instead of one clean answer.",
  },
  explanation: {
    correctIdea: "Phase estimation estimates the phase of one eigenstate at a time; a superposition of eigenstates just runs several phase estimations in superposition simultaneously.",
    whyCorrect: "This is why reading one chosen eigenphase takes its eigenstate. Shor's algorithm uses the superposition case on purpose: it feeds in $|1\\rangle$ and accepts whichever eigenphase the measurement picks.",
    whyWrong: ["Saying 'it would just fail' without explaining the mechanism misses that it doesn't error. It produces a physically meaningful but different (mixed) result."],
  },
};
