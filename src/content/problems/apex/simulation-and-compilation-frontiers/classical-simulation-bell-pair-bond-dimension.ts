import type { NumericProblem } from "@/lib/problems/types";

const numberOfPairs = 5;
const bondDimension = 2 ** numberOfPairs;

export const classicalSimulationBellPairBondDimension: NumericProblem = {
  meta: {
    slug: "classical-simulation-bell-pair-bond-dimension",
    title: "Bond Dimension of a Maximally-Entangled Clifford Circuit",
    course: "simulation-and-compilation-frontiers",
    lesson: "apex/simulation-and-compilation-frontiers/when-classical-simulation-works",
    difficulty: "intermediate",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["gottesman-knill", "stabilizer-circuits", "bond-dimension", "tensor-networks"],
    prerequisites: ["apex/simulation-and-compilation-frontiers/when-classical-simulation-works"],
  },
  question: {
    type: "numeric",
    prompt:
      "Consider a 10-qubit circuit: apply H to qubits 0-4, then CNOT(i, i+5) for each $i = 0$..4, entangling each of qubits 0-4 with its own independent partner in 5-9. The circuit is Clifford-only. What is the bond dimension $\\chi$ needed for an exact matrix-product-state representation across the cut separating {0,...,4} from {5,...,9}?",
    inputHint: "an integer",
  },
  answer: {
    type: "numeric",
    value: bondDimension,
    tolerance: 0,
    incorrectFeedback:
      "Each of the 5 independent Bell pairs contributes exactly 1 ebit of entanglement entropy across the cut (the same argument the lesson ran for 3 pairs, reaching 3 ebits). Add up the ebits for the pairs in this circuit. The bond dimension is $\\chi = 2^{\\text{entropy in ebits}}$, not the entropy itself and not the qubit count.",
    nearMisses: [
      {
        value: numberOfPairs,
        feedback: "5 is the entropy in ebits. Bond dimension is the Schmidt rank, 2 raised to that entropy, not the entropy itself.",
      },
      {
        value: 10,
        feedback: "10 is the qubit count. Bond dimension is set by the entropy across one cut, which here is 5 ebits.",
      },
      {
        value: 1024,
        feedback: "$1024 = 2^{10}$ is the full Hilbert-space dimension of all ten qubits. The bond dimension is capped by the dimension of one side of the cut, which holds five qubits.",
      },
      {
        value: 8,
        feedback: "8 is the lesson's own 3-pair answer. This circuit has 5 crossing pairs, not 3, so redo the count for this one.",
      },
    ],
  },
  hints: [
    { text: "This is the lesson's worked example of crossing Bell pairs, scaled up from 3 pairs to 5. Recall how the entropy across the cut followed from the number of pairs there." },
    { text: "Because the 5 pairs are mutually independent, the reduced state on {0,...,4} is the tensor product of 5 maximally mixed single-qubit states, the same pattern that gave I/8 for the lesson's 3 pairs." },
    { text: "Count the ebits across the cut, one per independent pair. Then ask how many equal Schmidt coefficients it takes to carry that much entropy." },
  ],
  solution: {
    steps: [
      { description: "Each CNOT(i, i+5) after H on qubit i creates one Bell pair straddling the {0,...,4}|{5,...,9} cut, exactly as in the lesson's 3-pair worked example." },
      { description: "The 5 pairs are built from 5 disjoint qubit pairs with no gates coupling different pairs, so the reduced state on {0,...,4} factors as a tensor product: $\\rho_A = (I/2)^{\\otimes 5} = I/32$, the maximally mixed state on 5 qubits, by the same argument the lesson verified numerically for 3 pairs ($\\rho_A = I/8$)." },
      { description: "A maximally mixed state on $2^5=32$ levels has entropy $\\log_2 32 = 5$ ebits (flat spectrum, all eigenvalues 1/32), which is also the absolute maximum possible for a 5-vs-5 cut of 10 qubits.", latex: "S = \\log_2(32) = 5 \\text{ ebits}" },
      { description: "Bond dimension for an exact MPS representation equals the Schmidt rank, $\\chi=2^S=2^5=32$.", latex: "\\chi = 2^{5} = 32" },
    ],
    finalAnswer: `χ = ${bondDimension}`,
  },
  explanation: {
    correctIdea:
      "A Clifford circuit can push entanglement all the way to the maximum a bipartition allows. Gottesman-Knill is indifferent to that, since it simulates by tracking the stabilizer group algebraically, never the entanglement structure directly. The same state, viewed through the tensor-network lens, needs the maximum possible bond dimension for that cut.",
    whyCorrect:
      "The 5 independent Bell pairs give a reduced state that is exactly the maximally mixed state on 5 qubits (I/32), whose entropy (5 ebits) is provably the largest any state can have across a 5-vs-5 cut, forcing $\\chi = 32$. That is a statement about this cut: ordering each qubit next to its partner would bring every cut of the chain down to $\\chi = 2$ at most.",
    whyWrong: [
      "Answering 5 confuses the entropy (in ebits) with the bond dimension itself. $\\chi$ is 2 raised to the entropy, not the entropy.",
      "Answering 10 or $1024=2^{10}$ uses the total qubit count or the full Hilbert space dimension rather than the dimension of just one side of the cut.",
    ],
  },
};
