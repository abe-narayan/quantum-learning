import type { NumericProblem } from "@/lib/problems/types";

export const averageTeleportationFidelity: NumericProblem = {
  meta: {
    slug: "average-teleportation-fidelity",
    title: "Average Teleportation Fidelity from Singlet Fraction",
    course: "quantum-information-theory",
    lesson: "quantum-mastery/quantum-information-theory/rigorous-teleportation-and-superdense-coding",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["teleportation", "fidelity"],
    prerequisites: ["quantum-mastery/quantum-information-theory/rigorous-teleportation-and-superdense-coding"],
  },
  question: {
    type: "numeric",
    prompt:
      "Using the standard (Haar-averaged) formula $F_{\\text{avg}} = (2F_e + 1)/3$, compute the average teleportation fidelity for a Bell-diagonal resource state with singlet fraction $F_e=0.85$.",
    inputHint: "to 2 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.9,
    tolerance: 0.005,
    incorrectFeedback: "$F_{\\text{avg}}$ rises from 1/2 at $F_e = 1/4$ to 1 at $F_e = 1$, so a resource with $F_e = 0.85$ sits near the top of that range. Double $F_e$, add 1, and only then divide by 3.",
    nearMisses: [
      { value: 0.85, feedback: "0.85 is the singlet fraction $F_e$ itself. The Haar average maps it through $(2F_e + 1)/3$, which lifts it." },
      { value: (2 * 0.85) / 3, tolerance: 0.005, feedback: "The +1 in the numerator is missing. Without it a maximally mixed resource ($F_e = 1/4$) would score 1/6 instead of 1/2, the value a random guess achieves." },
      { value: 0.5, feedback: "0.5 is what a random guess scores, the value $F_e = 1/4$ would give. This resource is far better than that." },
    ],
  },
  hints: [
    { text: "Sanity check the range before you compute: $F_e = 1/4$ (a useless separable resource) must map to 1/2, what a random guess scores, and $F_e = 1$ must map to 1. Your answer should sit close to the top of that range." },
  ],
  solution: {
    steps: [
      { description: "$F_{\\text{avg}}=(2\\times0.85+1)/3 = 2.7/3 = 0.9$" },
    ],
    finalAnswer: "$F_{\\text{avg}} = 0.9$.",
  },
  explanation: {
    correctIdea: "This averaged formula answers a different question than a specific-state fidelity computation. It is the mean fidelity over every possible message state, weighted by the Haar measure.",
    whyCorrect: "$(2\\times 0.85+1)/3 = 0.9$ is the mean over all message states, with fidelity in the squared convention. The lesson's $F \\approx 0.9528$ answers a different question: it is for one specific message state and a resource with $F_e=0.9$, in the amplitude convention, which is the square root of the squared one.",
  },
};
