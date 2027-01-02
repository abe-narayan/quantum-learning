import { swapOverheadForLinearChain } from "@/lib/quantum/transpilation";
import type { NumericProblem } from "@/lib/problems/types";

const value = swapOverheadForLinearChain(1, 4);

export const swapOverhead14: NumericProblem = {
  meta: {
    slug: "swap-overhead-1-4",
    title: "SWAP Overhead for Control=1, Target=4",
    course: "compilation-and-hybrid-algorithms",
    lesson: "quantum-software/compilation-and-hybrid-algorithms/quantum-compilation-and-transpilation",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["transpilation"],
    prerequisites: ["quantum-software/compilation-and-hybrid-algorithms/quantum-compilation-and-transpilation"],
  },
  question: {
    type: "numeric",
    prompt: "Using $2(d-1)$, how many SWAP gates does bridging control=1, target=4 need on a linear chain?",
    inputHint: "as an integer",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0,
    incorrectFeedback: "Check the distance $d$ between positions 1 and 4 first, then evaluate $2(d-1)$.",
    nearMisses: [
      { value: 6, feedback: "6 is 2d. Adjacent qubits need no swaps at all, so the formula uses $d-1$." },
      { value: 2, feedback: "2 is $d-1$, the number of hops one way. The factor of 2 covers walking the qubit back afterwards." },
      { value: 3, feedback: "3 is the distance d itself, not the swap count it costs." },
    ],
  },
  hints: [
    { text: "First find the distance between positions 1 and 4." },
    { text: "One qubit has to close all but one of those steps to sit next to the other, and then walk back." },
    { text: "Substitute your $d$ into $2(d-1)$ and evaluate. Adjacent qubits would need no swaps at all; each extra step of distance adds two." },
  ],
  solution: {
    steps: [{ description: "The distance is $d = |1-4| = 3$, so the overhead is $2(3-1) = 4$ SWAP gates." }],
    finalAnswer: "4",
  },
  explanation: {
    correctIdea: "Only the distance sets the cost. The qubits need to end up adjacent, which takes $d-1$ SWAPs, and then the same number again to restore the order.",
    whyCorrect: "Control and target sit $d = 3$ apart, so the control has to be walked $d - 1 = 2$ hops to become adjacent and then walked back, giving $2(d - 1) = 4$ SWAPs.",
    whyWrong: ["Using $d$ instead of $d-1$ (forgetting that adjacent qubits need 0 swaps) would give an incorrect answer of 6 instead of 4."],
  },
};
