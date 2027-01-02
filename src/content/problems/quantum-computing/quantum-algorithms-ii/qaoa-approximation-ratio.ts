import { qaoaCircuit, expectedCutSize, bruteForceMaxCut } from "@/lib/quantum/qaoa";
import type { NumericProblem } from "@/lib/problems/types";

const edges: [number, number][] = [[0, 1], [1, 2], [0, 2]];
const achieved = expectedCutSize(qaoaCircuit(3, edges, [0.6], [0.3]), edges);
const value = achieved / bruteForceMaxCut(3, edges);

export const qaoaApproximationRatio: NumericProblem = {
  meta: {
    slug: "qaoa-approximation-ratio",
    title: "QAOA's Approximation Ratio on the Triangle Graph",
    course: "quantum-algorithms-ii",
    lesson: "quantum-computing/quantum-algorithms-ii/qaoa-a-worked-max-cut-example",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["qaoa"],
    prerequisites: ["quantum-computing/quantum-algorithms-ii/qaoa-a-worked-max-cut-example"],
  },
  question: {
    type: "numeric",
    prompt: "For the triangle graph with one QAOA layer at $\\gamma = 0.6$, $\\beta = 0.3$ (cost unitary $e^{-i\\gamma C}$ with $C=\\sum(1-Z_iZ_j)/2$ over the edges, mixer $e^{-i\\beta\\sum X_i}$, starting from the uniform superposition), compute the approximation ratio: the expected cut size divided by the true maximum cut (2).",
    inputHint: "as a decimal to four places",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.0002,
    incorrectFeedback: "Two numbers are needed: the expected cut at these angles, and the largest cut a triangle allows. For the first, find how likely the strings $000$ and $111$ are in the final state, since every other string cuts two edges.",
    nearMisses: [
      { value: 1, tolerance: 0.0002, feedback: "1 would mean the strings $000$ and $111$, which cut no edge, never occur. They keep a small probability at these angles, so give four decimal places." },
      {
        value: achieved,
        tolerance: 0.05,
        feedback: "That is the expected cut size itself. The approximation ratio divides it by the true maximum cut, which the prompt gives as 2.",
      },
      { value: 0.75, feedback: "0.75 is the ratio of the untouched uniform superposition's baseline cut, $|E|/2 = 1.5$, against the maximum of 2. The QAOA layer at these tuned angles does considerably better." },
    ],
  },
  hints: [
    { text: "On a triangle a bit string cuts two edges, except $000$ and $111$, which cut none. So the expected cut follows from the probabilities of those two strings in the final state." },
    { text: "The cost unitary leaves the amplitude $1/\\sqrt8$ of $000$ and $111$ alone and multiplies the other six by $e^{-2i\\gamma}$. The mixer then applies $\\cos\\beta\\, I - i\\sin\\beta\\, X$ to each qubit." },
    { text: "Into the final amplitude of $000$, a string with $k$ ones feeds its amplitude times $\\cos^{3-k}\\beta\\,(-i\\sin\\beta)^k$. Add all eight and square the magnitude; $111$ has the same probability. The expected cut is $2\\,(1 - 2P(000))$." },
  ],
  solution: {
    steps: [
      { description: "$C$ is 0 on $000$ and $111$ and 2 on the other six strings, so the expected cut is $2\\,(1 - P(000) - P(111))$, and by symmetry $P(000) = P(111)$." },
      { description: "With $c = \\cos\\beta$ and $s = \\sin\\beta$, adding the contributions of the eight strings gives the final amplitude of $000$.", latex: "\\begin{aligned} A &= \\tfrac{1}{\\sqrt8}\\big(c^3 + is^3 \\\\ &\\qquad - 3cs\\,e^{-2i\\gamma}(s + ic)\\big) \\\\&\\approx \\tfrac{1}{\\sqrt8}(0.0270 - 0.0341i) \\end{aligned}" },
      { description: `So $P(000) = |A|^2 \\approx 0.000237$, and the expected cut is $2\\,(1 - 2 \\times 0.000237) \\approx ${achieved.toFixed(4)}$.` },
      { description: `Ratio ≈ ${achieved.toFixed(4)} / 2 ≈ ${value.toFixed(4)}.` },
    ],
    finalAnswer: `≈${value.toFixed(4)}`,
  },
  explanation: {
    correctIdea: "The approximation ratio is the standard way to measure how close a heuristic optimization algorithm gets to the true optimum.",
    whyCorrect: "At these angles interference leaves very little probability on $000$ and $111$, the two colorings that cut no edge, so the expected cut is 1.99905 out of a largest possible 2.",
    whyWrong: ["A ratio noticeably below 1 would mean the chosen angles are far from optimal, and these came from a grid search."],
  },
};
