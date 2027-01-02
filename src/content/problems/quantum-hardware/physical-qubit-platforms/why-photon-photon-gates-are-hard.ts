import type { ConceptualProblem } from "@/lib/problems/types";

export const whyPhotonPhotonGatesAreHard: ConceptualProblem = {
  meta: {
    slug: "why-photon-photon-gates-are-hard",
    title: "Why Two-Photon Gates Lack a Direct Interaction Mechanism",
    course: "physical-qubit-platforms",
    lesson: "quantum-hardware/physical-qubit-platforms/photonic-qubits",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["photonic-qubits"],
    prerequisites: ["quantum-hardware/physical-qubit-platforms/photonic-qubits"],
  },
  question: {
    type: "conceptual",
    prompt: "Every other platform's two-qubit gate relies on some physical interaction between its qubits. Name each platform's mechanism briefly, then explain why photons lack an equivalent.",
    placeholder: "Trapped ions use... Neutral atoms use... Photons lack an equivalent because...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["shared motional mode", "rydberg", "coupling mechanism", "vibrat", "capacit", "exchange interaction", "exchange coupling", "exchange integral", "coulomb", "collective motion", "phonon", "coupler", "resonator", "shake together", "wobble together", "shared shaking", "shared motion", "motional bus", "normal modes", "blockade", "block each other", "atoms block", "wired", "swap", "overlap"],
        missingFeedback:
          "The question asks for the other platforms first. Name, for each one, the physical thing that lets two of its qubits feel each other.",
      },
      {
        phrases: ["don't interact", "do not interact", "never interact", "pass through", "no natural interaction", "no natural equivalent", "lack a natural equivalent", "no equivalent", "do not feel", "do not talk", "does not affect", "barely interact", "weakly interact", "no direct interaction", "nothing like that", "dont interact", "dont feel", "dont talk", "doesnt affect", "straight through each other", "go through each other", "without doing anything", "ignore each other", "no photon photon", "no such force", "no such shift", "no direct two qubit", "extremely weak", "negligible", "notice each other", "pass each other", "without any effect"],
        missingFeedback:
          "You have the other platforms covered. Now say what happens when two beams of light meet, and what that leaves photonic gates without.",
      },
    ],
    incorrectFeedback: "Name at least one other platform's specific interaction mechanism, and explicitly state why photons lack an analogous one.",
    partialFeedback: "Good. Now be explicit that ordinary light beams pass through each other without interacting, unlike the other platforms' mechanisms.",
    modelAnswers: [
      "Trapped ions use a shared motional mode, neutral atoms use the Rydberg blockade, and superconducting qubits use a direct circuit coupling mechanism. Photons have no natural equivalent because two beams of light simply pass through each other without interacting.",
      "Every other platform has a physical handle: the shared motional mode for ions, a Rydberg interaction for neutral atoms, capacitive coupling on a chip. Photons do not interact with each other in ordinary media, so there is no direct interaction to build a two-qubit gate from, and it has to be manufactured through measurement.",
    ],
  },
  hints: [
    { text: "Trapped ions: the shared vibrational (motional) mode. Neutral atoms: Rydberg blockade." },
    { text: "Both rely on a physical interaction between the qubits' carriers." },
    { text: "Two beams crossing in ordinary glass emerge unchanged. Ask what that says about building a gate out of them." },
  ],
  solution: {
    steps: [
      { description: "Trapped ions use their shared vibrational (motional) mode; neutral atoms use Rydberg blockade. Both are physical interactions between the qubit carriers." },
      { description: "Superconducting qubits use direct circuit coupling, capacitive or inductive; spin qubits use exchange interactions between nearby confined electrons." },
      { description: "Photons, by contrast, interact with each other only through optical nonlinearities that are extremely weak at the single-photon level in ordinary media. Two light beams normally pass straight through one another, so there is no comparably direct, efficient interaction mechanism to build a two-qubit gate from." },
    ],
    finalAnswer: "Other platforms rely on a physical interaction (shared motion, Rydberg blockade, circuit coupling); photons lack a natural equivalent, since ordinary light beams do not interact with each other.",
  },
  explanation: {
    correctIdea: "The other platforms each have a carrier that interacts with its neighbors; photons do not, which gives them a central challenge of their own.",
    whyCorrect: "Every other platform has a carrier that already interacts with its neighbors: shared motion, a Rydberg dipole, a capacitor, an exchange integral. Photons in ordinary media superpose and pass on, so a two-photon gate has to be manufactured out of measurement and postselection rather than found in the physics.",
    whyWrong: ["Describing this only as 'photons are difficult to control' without naming the specific missing interaction mechanism misses the actual physical reason."],
  },
};
