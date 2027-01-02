import { uniformSuperposition, expectedCutSize } from "@/lib/quantum/qaoa";
import type { NumericProblem } from "@/lib/problems/types";

const edges: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0]];
const value = expectedCutSize(uniformSuperposition(4), edges);

export const expectedCutFourEdges: NumericProblem = {
  meta: {
    slug: "expected-cut-four-edges",
    title: "Expected Cut Size for a 4-Edge Graph at Baseline",
    course: "quantum-algorithms-ii",
    lesson: "quantum-computing/quantum-algorithms-ii/qaoa-and-combinatorial-optimization",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["qaoa"],
    prerequisites: ["quantum-computing/quantum-algorithms-ii/qaoa-and-combinatorial-optimization"],
  },
  question: {
    type: "numeric",
    prompt: "For a 4-node cycle graph (4 edges), what is the expected cut size of the plain uniform superposition (no QAOA layers applied)?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "With no layers applied, all 16 colorings are equally likely. Take one edge: in what fraction of colorings do its two ends differ? Then add that up over the edges.",
    nearMisses: [
      { value: 4, feedback: "4 is the total edge count, the cut you would get only if every edge were cut. A uniformly random coloring does not cut them all: find the chance that the two ends of one edge differ." },
      { value: 1, feedback: "1 comes from giving each edge a cut probability of $1/4$, which counts only one of the two colorings that cut it. Both 01 and 10 do. Redo the sum over all four edges." },
    ],
  },
  hints: [
    { text: "With no QAOA layers applied, the state is the uniform superposition, which colors each node independently at random. Ask what fraction of edges a uniformly random coloring cuts on average." },
    { text: "Take one edge. Of the four equally likely colorings of its two ends, how many give the ends different colors?" },
    { text: "Averages add even though edges share nodes. Turn your count for one edge into a probability and add it over all four edges." },
  ],
  solution: {
    steps: [
      { description: "An edge is cut in 2 of the 4 equally likely colorings of its ends (01 and 10), so with probability $1/2$." },
      { description: "Adding over the 4 edges, the expected cut size is $4 \\times 1/2 = 2$, which is $|E|/2$." },
    ],
    finalAnswer: "2.0",
  },
  explanation: {
    correctIdea: "The $|E|/2$ baseline rule holds for any graph, not just the triangle and single-edge examples worked out in the lesson.",
    whyCorrect: "An edge is cut when its two ends get different colors, which is 2 of their 4 equally likely colorings. Averages add even though edges share nodes, so four edges give $4 \\times 1/2 = 2$.",
    whyWrong: ["Answering 4 (the full edge count) would assume every edge is always cut, ignoring that a random coloring cuts only half of them on average."],
  },
};
