import type { NumericProblem } from "@/lib/problems/types";

export const relativeEntropyNearPure: NumericProblem = {
  meta: {
    slug: "relative-entropy-near-pure",
    title: "Relative Entropy for a Nearly Pure State vs. the Maximally Mixed State",
    course: "quantum-information-theory",
    lesson: "quantum-mastery/quantum-information-theory/relative-entropy-and-mixed-state-entanglement",
    difficulty: "master",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["relative-entropy", "klein-inequality"],
    prerequisites: ["quantum-mastery/quantum-information-theory/relative-entropy-and-mixed-state-entanglement"],
  },
  question: {
    type: "numeric",
    prompt:
      "Compute the quantum relative entropy $S(\\rho\\|\\sigma)$ in bits for $\\rho=\\mathrm{diag}(0.99, 0.01)$ and $\\sigma=I/2$ (both already diagonal in the same basis).",
    inputHint: "bits, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.919207,
    tolerance: 0.001,
    incorrectFeedback:
      "Since $\\rho$ and $\\sigma$ commute (both diagonal), $S(\\rho\\|\\sigma) = \\sum_i p_i \\log_2(p_i/q_i) = 0.99\\log_2(0.99/0.5) + 0.01\\log_2(0.01/0.5)$.",
    nearMisses: [
      { value: 0.080793, tolerance: 0.002, feedback: "That is $S(\\rho)$, the state's own entropy. Against the maximally mixed $\\sigma$ the two are related by $S(\\rho\\|I/2) = 1 - S(\\rho)$, so subtract it from one bit." },
      { value: 1, feedback: "1 bit is the relative entropy of a pure state against I/2, the maximum for a qubit. This $\\rho$ is very nearly pure but not quite, so it falls just short." },
      { value: 0.531, tolerance: 0.005, feedback: "0.531 is the lesson's diag(0.9, 0.1) example. This $\\rho$ sits further from the maximally mixed state, so its relative entropy is larger." },
    ],
  },
  hints: [
    { text: "$\\rho$ and $\\sigma$ are simultaneously diagonal, so the general definition reduces to the classical Kullback-Leibler (KL) divergence between (0.99,0.01) and (0.5,0.5)." },
    { text: "$0.99\\log_2 1.98 + 0.01\\log_2 0.02$." },
  ],
  solution: {
    steps: [
      { description: "$S(\\rho\\|\\sigma)=0.99\\log_2(0.99/0.5)+0.01\\log_2(0.01/0.5)$" },
      { description: "$=0.99\\log_2(1.98)+0.01\\log_2(0.02)\\approx0.99(0.985500)+0.01(-5.643856)$" },
      { description: "$\\approx0.975645-0.056439$" },
    ],
    finalAnswer: "$S(\\rho\\|\\sigma) \\approx 0.919$ bits.",
  },
  explanation: {
    correctIdea: "For commuting states, quantum relative entropy reduces exactly to the classical KL divergence of the shared eigenbasis's probability distributions.",
    whyCorrect: "The value lands strictly above the diag(0.9,0.1) case worked in the lesson (about 0.531 bits), which is the expected direction: $\\rho$ here sits further from the maximally mixed $\\sigma$, and relative entropy is measuring exactly that separation.",
  },
};
