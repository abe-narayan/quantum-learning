import type { NumericProblem } from "@/lib/problems/types";

const swapsPerLayer = 4;
const cnotsPerSwap = 3;
const cnotFidelity = 0.995;
const cnotsPerLayer = swapsPerLayer * cnotsPerSwap;
/** Deepest circuit whose routing overhead alone still survives with probability >= 1/2. */
const value = Math.floor(Math.log(0.5) / Math.log(cnotFidelity) / cnotsPerLayer);

export const totalSwaps500Iterations: NumericProblem = {
  meta: {
    slug: "total-swaps-500-iterations",
    title: "How Many Ansatz Layers the Routing Overhead Survives",
    course: "compilation-and-hybrid-algorithms",
    lesson: "quantum-software/compilation-and-hybrid-algorithms/hybrid-workflows",
    difficulty: "advanced",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["hybrid-workflows", "routing", "noise"],
    prerequisites: ["quantum-software/compilation-and-hybrid-algorithms/hybrid-workflows"],
  },
  question: {
    type: "numeric",
    prompt:
      "A VQE ansatz stacks identical entangling layers inside one circuit. Each layer pays 4 SWAP gates of routing overhead, each SWAP compiles to 3 CNOTs, and each CNOT succeeds with probability 0.995, independently of the others. Every execution starts from a freshly reset register, so errors build up within one circuit and are not handed from one optimizer iteration to the next. Counting the routing overhead alone and nothing else in the circuit, what is the largest number of layers for which one execution gets through all of its routing CNOTs without an error with probability 0.5 or better?",
    inputHint: "a whole number of layers",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0,
    incorrectFeedback:
      "Three multiplications stack here before any probability is taken: layers to SWAPs, SWAPs to CNOTs, and then each CNOT contributing a factor of 0.995. Assemble the per-layer CNOT count first, raise the fidelity to the total, and only then solve for the layer count.",
    nearMisses: [
      {
        value: value + 1,
        feedback:
          "One layer too many. The exact solution is not a whole number, and at this count the routing has already dropped under one half, so the largest layer count that still qualifies is the one below.",
      },
      {
        value: Math.floor(Math.log(0.5) / Math.log(cnotFidelity) / swapsPerLayer),
        feedback:
          "Each SWAP has been counted as a single two-qubit gate. On hardware without a native SWAP it decomposes into three CNOTs, so the routing costs three times the two-qubit operations this assumes.",
      },
      {
        value: Math.round(Math.log(0.5) / Math.log(cnotFidelity)),
        tolerance: 2,
        feedback:
          "That is the total CNOT budget rather than a layer count. Divide it by the number of CNOTs one layer spends on routing.",
      },
    ],
  },
  hints: [
    {
      text: "Nothing here is a probability until the last step. Start by counting how many two-qubit operations one layer spends purely on moving qubits around, remembering what a SWAP costs on hardware that has no native one.",
    },
    {
      text: "Every one of those operations contributes the same independent factor, so N layers give that factor raised to a power you can now write down. Set it against the target and take logarithms to bring N down from the exponent.",
    },
    {
      text: "Solve for N, then round with the direction of the inequality in mind: the question asks for the last layer count still at or above one half, not the first one below.",
    },
  ],
  solution: {
    steps: [
      {
        description: "Count the routing operations per layer, at three CNOTs per SWAP.",
        latex: "\\begin{aligned} &4\\ \\text{SWAP} \\times 3\\ \\text{CNOT/SWAP} \\\\ &= 12\\ \\text{CNOT per layer} \\end{aligned}",
      },
      {
        description: "All of them are independent, so their fidelities multiply across the N layers of one circuit.",
        latex: "\\begin{aligned} &0.995^{\\,12N} \\ge \\tfrac12 \\\\ &\\Longleftrightarrow\\; N \\le \\frac{\\ln 0.5}{12\\,\\ln 0.995} \\approx 11.52 \\end{aligned}",
      },
      {
        description:
          "Rounding down gives 11 layers. This limit applies to each execution on its own: running more optimizer iterations or more shots repeats the same odds and does not make them worse.",
      },
    ],
    finalAnswer: "11 layers",
  },
  explanation: {
    correctIdea:
      "Routing errors accumulate within one circuit execution, so routing overhead limits how deep a circuit can be. They do not accumulate across the iterations of a hybrid loop, because each execution starts afresh.",
    whyCorrect:
      "Twelve CNOTs of routing per layer at 0.995 each gives $0.995^{12N}$, and setting that to one half gives $N \\approx 11.5$, so 11 whole layers, before a single ansatz gate is counted.",
    whyWrong: [
      "Treating a SWAP as one two-qubit gate understates the routing cost threefold, since hardware without a native SWAP compiles it into three CNOTs.",
      "Reporting the total CNOT budget answers a different question: it is the depth in gates, not the number of layers that depth pays for.",
    ],
  },
};
