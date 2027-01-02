import type { NumericProblem } from "@/lib/problems/types";

export const capacityEntanglementBreakingThreshold: NumericProblem = {
  meta: {
    slug: "capacity-entanglement-breaking-threshold",
    title: "Where the Depolarizing Channel Becomes Entanglement-Breaking",
    course: "quantum-shannon-theory",
    lesson: "quantum-mastery/quantum-shannon-theory/capstone-what-can-be-sent-through-noise",
    difficulty: "intermediate",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["quantum-capacity", "entanglement-breaking", "depolarizing-channel"],
    prerequisites: ["quantum-mastery/quantum-shannon-theory/capstone-what-can-be-sent-through-noise"],
  },
  question: {
    type: "numeric",
    prompt:
      "Sending half of a maximally entangled pair through the depolarizing channel $N_p(\\rho) = (1-p)\\rho + p\\,I/2$ produces the Choi-like state $(1-p)|\\Phi^+\\rangle\\langle\\Phi^+| + p\\,I_4/4$. Its partial transpose (over the channel's output qubit) has eigenvalues $1/2 - p/4$ (three-fold, symmetric subspace) and $3p/4 - 1/2$ (the antisymmetric singlet direction). The channel becomes entanglement-breaking, which guarantees quantum capacity zero, exactly when the singlet eigenvalue first reaches 0. Solve 3p/4 - 1/2 = 0 for $p$.",
    inputHint: "as a decimal, 4 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.6667,
    tolerance: 0.001,
    incorrectFeedback: "Rearrange the equation to $3p/4 = 1/2$, then multiply both sides by the reciprocal of 3/4 to leave $p$ alone.",
    nearMisses: [
      { value: 2, feedback: "2 comes from setting the symmetric eigenvalue 1/2 − p/4 to zero. That root lies outside the physical range, so it never binds; only the singlet direction does." },
      { value: 0.2524, tolerance: 0.002, feedback: "0.2524 is where the hashing lower bound stops certifying a positive capacity. That is a failure to certify, not a proof of zero capacity. A rigorous zero arrives later, and the channel becomes entanglement-breaking later still." },
      { value: 0.5, feedback: "At $p = 0.5$ the singlet eigenvalue is still negative, so the state is still entangled and the channel is not yet entanglement-breaking." },
    ],
  },
  hints: [
    { text: "The Peres-Horodecki criterion says a two-qubit state is entangled exactly when its partial transpose has a negative eigenvalue." },
    { text: "Only the singlet-direction eigenvalue, 3p/4 - 1/2, can go negative for p in [0,1]; the three-fold symmetric eigenvalue 1/2 - p/4 stays non-negative throughout." },
    { text: "Set 3p/4 - 1/2 = 0 and solve for p." },
  ],
  solution: {
    steps: [
      { description: "The Peres-Horodecki criterion (exact for two qubits) says the state is separable exactly when every partial-transpose eigenvalue is non-negative." },
      { description: "The only eigenvalue that can go negative is the singlet one, $\\tfrac{3p}{4}-\\tfrac12$; setting it to $0$: $\\tfrac{3p}{4}=\\tfrac12$." },
      { description: "$p = \\tfrac12\\cdot\\tfrac43 = \\tfrac23 \\approx 0.6667$." },
    ],
    finalAnswer: "$p = 2/3 \\approx 0.6667$.",
  },
  explanation: {
    correctIdea:
      "The depolarizing channel becomes entanglement-breaking (every state it helps produce via one shared half is separable) at $p = 2/3$, and every entanglement-breaking channel has quantum capacity exactly zero, since no entanglement, and therefore no quantum information, can survive it even in principle.",
    whyCorrect:
      "Below $p = 2/3$ the singlet eigenvalue is negative, so half of a maximally entangled pair sent through the channel stays entangled with its partner. At $p = 2/3$ the eigenvalue reaches 0 and that entanglement is gone, and a channel that cannot keep it for a maximally entangled input cannot keep it for any input.",
    whyWrong: [
      "Solving 1/2 - p/4 = 0 instead gives p=2, outside the physical range [0,1]. That eigenvalue never causes a problem for any valid depolarizing parameter; only the singlet direction does.",
      "This threshold (p=2/3, exact and rigorous) is a larger number than the hashing bound's zero-crossing (p≈0.2524, where a lower-bound certification fails rather than the true capacity provably vanishing). Confusing the two conflates a rigorous zero with a merely uncertified region. (Capacity is in fact known to vanish earlier, from p=1/3, by the no-cloning bound; entanglement-breaking is a sufficient condition, not the sharpest one.)",
    ],
  },
};
