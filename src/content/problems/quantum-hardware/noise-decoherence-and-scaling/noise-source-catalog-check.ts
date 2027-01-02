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
      b: "A stale calibration gives the same wrong rotation on every run, and recalibrating removes it. Dephasing needs a phase that differs unpredictably from run to run.",
      c: "That is crosstalk: a drive meant for one qubit also turns its neighbor, in a repeatable way. It is a coherent rotation, not a random loss of phase.",
      d: "That is readout error. It arises when the signal from a measurement is sorted into 0 or 1, by which point there is no phase left for it to disturb.",
    },
    defaultIncorrectFeedback: "Pure dephasing comes from random, incoherent phase kicks, such as those from fluctuating magnetic flux in superconducting qubits.",
  },
  hints: [
    { text: "Pure dephasing is the loss of a definite phase between $|0\\rangle$ and $|1\\rangle$ with no energy gained or lost. Look for a source that can do that." },
    { text: "The energy gap between $|0\\rangle$ and $|1\\rangle$ sets how fast their relative phase advances. Ask what would disturb that gap or that phase." },
    { text: "A phase is only lost if the disturbance is unpredictable: it has to differ from one run to the next, not repeat the same way each time." },
  ],
  solution: {
    steps: [
      { description: "A fluctuating field, such as magnetic flux noise, shifts the qubit's frequency by a different amount in each run." },
      { description: "The relative phase between $|0\\rangle$ and $|1\\rangle$ is then random from run to run while the populations stay the same, which is pure dephasing." },
    ],
    finalAnswer: "Random phase kicks from fluctuating fields, such as flux noise: an incoherent error.",
  },
  explanation: {
    correctIdea: "Pure dephasing is loss of phase with no exchange of energy, so it comes from mechanisms that scramble the phase and leave the populations alone.",
    whyCorrect: "A fluctuating field shifts the qubit's frequency by an amount that differs from shot to shot, so the accumulated phase becomes random while the populations stay put. Randomized phase with fixed populations is what a dephasing channel produces, and the shot-to-shot variation is what makes it incoherent.",
    whyWrong: [
      { optionId: "b", text: "Names a coherent error. A stale calibration is a deterministic offset, undone by recalibration rather than modeled as a random channel." },
      { optionId: "c", text: "Names crosstalk, which is a unitary leak onto a neighbor." },
      { optionId: "d", text: "Names readout error, which happens in the classical discrimination step after the state is already measured." },
    ],
  },
};
