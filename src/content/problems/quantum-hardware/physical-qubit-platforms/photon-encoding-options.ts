import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const photonEncodingOptions: MultipleChoiceProblem = {
  meta: {
    slug: "photon-encoding-options",
    title: "Which Property Can Encode a Photonic Qubit?",
    course: "physical-qubit-platforms",
    lesson: "quantum-hardware/physical-qubit-platforms/photonic-qubits",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "multiple-choice",
    tags: ["photonic-qubits"],
    prerequisites: ["quantum-hardware/physical-qubit-platforms/photonic-qubits"],
  },
  question: {
    type: "multiple-choice",
    prompt: "A photonic qubit is encoded in some two-valued property of a single photon. Which of these photon properties could not serve that role at all?",
    options: [
      { id: "a", text: "Speed in vacuum (a fast photon versus a slow one)" },
      { id: "b", text: "Polarization (horizontal versus vertical axis)" },
      { id: "c", text: "Path (which of two waveguides it travels)" },
      { id: "d", text: "Arrival time (which of two time bins it lands in)" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Polarization is a standard encoding, and it is what real BB84 hardware sends down a fiber.",
      c: "Path encoding is another standard option: a photon in superposition across two waveguides is a photonic qubit.",
      d: "Time-bin encoding is a working photonic qubit encoding, standard in fiber links. Arrival time is a two-valued property all the same.",
    },
    defaultIncorrectFeedback: "An encoding needs a property that takes two distinguishable values. Ask which of these four takes only one value, the same value, for every photon in vacuum.",
  },
  hints: [
    { text: "An encoding needs a property with two distinguishable settings, one for $|0\\rangle$ and one for $|1\\rangle$." },
    { text: "Three of these four properties differ from photon to photon. One is the same number for every photon in vacuum." },
    { text: "Every photon in vacuum travels at c. There is no slow photon to pair against a fast one." },
  ],
  solution: {
    steps: [{ description: "Every photon in vacuum travels at c, so speed takes one value and cannot label two basis states. Polarization, path and arrival time each take two distinguishable settings, which is what an encoding needs." }],
    finalAnswer: "Speed in vacuum: it is $c$ for every photon, so there is no second value to encode $|1\\rangle$ against.",
  },
  explanation: {
    correctIdea: "A qubit encoding needs a physical property that can take two distinguishable values on the same particle. Speed in vacuum fails that test for photons before any hardware question arises.",
    whyCorrect: "An encoding needs a property that takes two distinguishable values. Speed in vacuum takes exactly one value for every photon, so there is nothing to label $|1\\rangle$ with, while polarization, path and time bin each supply the required pair.",
    whyWrong: [
      { optionId: "b", text: "Names polarization encoding. Horizontal and vertical are two settings of one property." },
      { optionId: "c", text: "Names path encoding. Which of two waveguides the photon is in is two-valued." },
      { optionId: "d", text: "Names time-bin encoding, real and in use." },
    ],
  },
};
