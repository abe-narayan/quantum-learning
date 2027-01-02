import type { NumericProblem } from "@/lib/problems/types";

export const distillationRateFromEntanglementEntropy: NumericProblem = {
  meta: {
    slug: "distillation-rate-from-entanglement-entropy",
    title: "Distillable Bell Pairs from Entanglement Concentration",
    course: "quantum-shannon-theory",
    lesson: "quantum-mastery/quantum-shannon-theory/entanglement-distillation-and-typical-subspaces",
    difficulty: "master",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["entanglement-distillation", "entanglement-concentration", "typical-subspace"],
    prerequisites: ["quantum-mastery/quantum-shannon-theory/entanglement-distillation-and-typical-subspaces"],
  },
  question: {
    type: "numeric",
    prompt:
      "Alice and Bob share $n = 500$ copies of $|\\psi\\rangle = \\sqrt{0.7}\\,|00\\rangle + \\sqrt{0.3}\\,|11\\rangle$. Using the entanglement-concentration protocol (measure only how many of the $n$ qubits are in $|0\\rangle$, then relabel the flat superposition that remains), what is the asymptotic estimate $m \\sim nH(p)$ of the number of near-perfect Bell pairs they can distill using only local operations and classical communication (LOCC)? Here $H(p)$ is the binary entropy, in bits, of $p = 0.7$. Give the nearest whole number of Bell pairs.",
    inputHint: "nearest whole number of Bell pairs (an asymptotic estimate, not an exact count for n=500)",
  },
  answer: {
    type: "numeric",
    value: 440.645,
    tolerance: 1,
    incorrectFeedback:
      "The entanglement-concentration protocol's asymptotic rate is $m \\sim nH(p)$ Bell pairs, where $H(p)$ is the binary Shannon entropy of the Schmidt coefficients. Compute $H(0.7) = -0.7\\log_2 0.7 - 0.3\\log_2 0.3$ first, then multiply by $n = 500$.",
    nearMisses: [
      { value: 500, tolerance: 1, feedback: "500 assumes each copy yields a full Bell pair. That holds only for a maximally entangled source, where $H = 1$ bit; here $H(0.7) \\approx 0.88$." },
      { value: 350, tolerance: 1, feedback: "350 uses the Schmidt coefficient 0.7 as the per-copy rate. The rate is the entropy those coefficients carry, not the coefficient itself." },
      { value: 0.881291, tolerance: 0.003, feedback: "That is $H(0.7)$, the per-copy rate in ebits. Multiply by the 500 copies." },
    ],
  },
  hints: [
    { text: "Over many copies, each one is worth as many Bell pairs as its entanglement entropy, which is the entropy of Alice's qubit alone. Find that for one copy first." },
    { text: "Compute $H(0.7) = -0.7\\log_2 0.7 - 0.3\\log_2 0.3$ first." },
    { text: "Then multiply by $n = 500$ copies." },
  ],
  solution: {
    steps: [
      { description: "The state $|\\psi\\rangle = \\sqrt{0.7}\\,|00\\rangle + \\sqrt{0.3}\\,|11\\rangle$ is already in Schmidt form with Schmidt coefficients 0.7 and 0.3, so its entanglement entropy equals the binary Shannon entropy $H(0.7)$." },
      { description: "$H(0.7) = -0.7\\log_2(0.7) - 0.3\\log_2(0.3) \\approx 0.360201 + 0.521090 \\approx 0.881291$ bits." },
      { description: "Entanglement concentration's asymptotic rate is $m \\approx n H(p)$, so $m \\approx 500 \\times 0.881291 \\approx 440.645$." },
    ],
    finalAnswer: "$m \\approx 441$ near-perfect Bell pairs (exact asymptotic value ≈ 440.645).",
  },
  explanation: {
    correctIdea:
      "Entanglement concentration converts $n$ copies of a pure partially-entangled state into approximately $nH(p)$ near-perfect Bell pairs by measuring how many copies sit in the $|00\\rangle$ branch and relabeling, where $H(p)$ is the state's own entanglement entropy.",
    whyCorrect:
      "Finding the number $k$ of copies in $|00\\rangle$ leaves a maximally entangled state of dimension $\\binom{n}{k}$. For large $n$, $k$ is close to np and $\\log_2\\binom{n}{k}$ is close to $nH(p)$, so relabeling the basis into qubits yields about nH($p$) Bell pairs. It is a large-n estimate: the lesson's worked $p = 0.9$, $n = 6$ example shows how far short of nH($p$) a handful of copies falls.",
    whyWrong: [
      "Using $n$ directly as the answer (500 Bell pairs) ignores that the state is only partially entangled. All 500 pairs would be extractable only if $p$ were 0.5, where $H(0.5) = 1$, not at $p = 0.7$.",
      "Using $p$ itself (0.7) or 1-p (0.3) as a per-copy rate instead of the Shannon entropy $H(p)$ confuses the Schmidt coefficient with the entropy those coefficients determine.",
    ],
  },
};
