import type { ConceptualProblem } from "@/lib/problems/types";

export const lossVsDecoherence: ConceptualProblem = {
  meta: {
    slug: "loss-vs-decoherence",
    title: "Photon Loss Is Not the Same Kind of Error as Decoherence",
    course: "physical-qubit-platforms",
    lesson: "quantum-hardware/physical-qubit-platforms/photonic-qubits",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["photonic-qubits"],
    prerequisites: ["quantum-hardware/physical-qubit-platforms/photonic-qubits"],
  },
  question: {
    type: "conceptual",
    prompt: "Explain the structural difference between photon loss and gradual $T_1/T_2$ decoherence, in terms of what actually happens to the qubit's information.",
    placeholder: "T₁/T₂ decoherence does... while photon loss instead...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["gradual", "continuous", "decay over time", "slowly", "bit by bit", "little by little", "smooth", "fade", "over time", "a little more", "as time goes on", "still have a qubit", "noisier", "damaged qubit", "qubit is still there", "progressively", "step by step", "slow leak", "slow noise"],
        missingFeedback:
          "Take decoherence first. Say how the qubit's information is affected as time passes, and whether that happens all at once.",
      },
      {
        phrases: ["binary", "survive or lost", "present or absent", "erasure", "photon is gone", "photon is just gone", "loss is all or nothing", "it is all or nothing", "loss is sudden", "there or not", "lost or not", "get nothing", "qubit is gone", "takes the qubit with it", "loss disappears", "totally gone", "shows up or", "yes or no", "nothing left", "no qubit", "other is all or nothing", "vanishes", "deletes", "disappear", "removes the carrier", "removes the photon", "you either get", "never arrives", "does not arrive", "arrives or does not", "either reaches the detector", "absorbed or scattered"],
        missingFeedback:
          "You have decoherence's shape. Now say what shape the other one has instead: what are the possible outcomes for a photon that was sent?",
      },
    ],
    incorrectFeedback: "Both error types have to be described, and the point is the shape of each rather than the physics behind it. One of them degrades a quantity smoothly, a little more with every passing microsecond. The other has exactly two outcomes per trial and nothing in between. Say which is which, and say what that difference does to how you would model each one.",
    partialFeedback: "Good. Now put the two side by side rather than describing one of them: name the shape of each outcome, and say what statistical object you would fit to each.",
    modelAnswers: [
      "T1 and T2 decoherence is gradual: the information degrades continuously over time, so you can talk about partial loss of coherence. Photon loss is an erasure instead: it is binary, all or nothing, because either the photon arrives or it does not.",
      "Decoherence is a continuous decay over time. Loss is a present or absent outcome, so the two need completely different treatment: you track one as a rate of degradation and the other as a survive or lost event.",
    ],
  },
  hints: [
    { text: "$T_1/T_2$ processes chip away at coherence a little at a time; there is a curve to draw." },
    { text: "A photon either arrives at the detector or it does not. Per trial, how many outcomes are there?" },
    { text: "Ask what you would fit to each: a decay curve, or a probability of getting through?" },
  ],
  solution: {
    steps: [
      { description: "$T_{1}/T_{2}$ decoherence is a gradual, continuous process: coherence and populations decay smoothly over time, as the dephasing and amplitude-damping channels demonstrate numerically." },
      { description: "Photon loss is instead a binary, all-or-nothing outcome per trial. The photon either survives to be detected, or it is absorbed or scattered and never arrives." },
      { description: "What differs is what a run leaves behind: a decayed or dephased qubit that is still there with nothing to flag it, or no qubit at all, which a missing detection reveals. The two need different error modeling and mitigation." },
    ],
    finalAnswer: "$T_1/T_2$ decoherence is gradual and continuous; photon loss is a binary survive-or-lost outcome. They are structurally different error types requiring different treatment.",
  },
  explanation: {
    correctIdea: "Photon loss is an erasure error, a different structure from the gradual dephasing and amplitude damping that $T_{1}$ and $T_{2}$ describe.",
    whyCorrect: "Decoherence leaves the qubit in its two-level space with a degraded state, and nothing flags which run went wrong. Loss removes the carrier from that space, and a missing detection says which qubit it was. A located error and an unlocated one call for different correction machinery.",
    whyWrong: ["Describing photon loss as 'just another form of decoherence' misses the structural difference between gradual dephasing and erasure."],
  },
};
