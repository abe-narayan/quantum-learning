import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const noiseSourceCatalogCheck: MultipleChoiceProblem = {
  meta: {
    slug: "noise-source-catalog-check",
    title: "Which Noise Source Causes Pure Dephasing?",
    course: "noise-decoherence-and-scaling",
    lesson: "quantum-hardware/noise-decoherence-and-scaling/sources-of-noise",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "multiple-choice",
    tags: ["noise-sources"],
    prerequisites: ["quantum-hardware/noise-decoherence-and-scaling/sources-of-noise"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Which noise source causes pure dephasing?",
    options: [
      { id: "a", text: "Random phase kicks from a fluctuating local field, an incoherent error" },
      { id: "b", text: "Stale calibration values drifting out of true, a coherent error" },
      { id: "c", text: "An unwanted rotation leaking onto a neighboring qubit, also coherent" },
      { id: "d", text: "Misclassifying the measured signal, a classical readout error" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Stale calibration is a coherent error, repaired by recalibration (Control & Readout), and it does not randomize phase from shot to shot.",
      c: "That's crosstalk, a unitary leak onto a neighboring qubit, not a random dephasing channel.",
      d: "That's readout error, covered in Control & Readout's Qubit Readout Techniques lesson.",
    },
    defaultIncorrectFeedback: "Pure dephasing comes from random, incoherent phase kicks, such as those from fluctuating magnetic flux in superconducting qubits.",
  },
  hints: [
    { text: "Pure dephasing is one of the two Kraus channels from Advanced Topics in Quantum Mechanics." },
    { text: "It models loss of phase coherence, not loss of energy." },
    { text: "Flux noise in superconducting qubits is a concrete physical example of this kind of dephasing." },
  ],
  solution: {
    steps: [{ description: "Pure dephasing is caused by random, incoherent phase kicks, such as those from fluctuating magnetic flux." }],
    finalAnswer: "Random phase kicks from fluctuating fields, such as flux noise: an incoherent error.",
  },
  explanation: {
    correctIdea: "Pure dephasing is the Kraus model for randomized phase, so it maps onto physical mechanisms that scramble phase without moving energy.",
    whyCorrect: "A fluctuating field shifts the qubit's frequency by an amount that differs from shot to shot, so the accumulated phase becomes random while the populations stay put. Randomized phase with fixed populations is what a dephasing channel produces, and the shot-to-shot variation is what makes it incoherent.",
    whyWrong: [
      { optionId: "b", text: "Names a coherent error. A stale calibration is a deterministic offset, undone by recalibration rather than modeled as a random channel." },
      { optionId: "c", text: "Names crosstalk, which is a unitary leak onto a neighbor." },
      { optionId: "d", text: "Names readout error, which happens in the classical discrimination step after the state is already measured." },
    ],
  },
};
