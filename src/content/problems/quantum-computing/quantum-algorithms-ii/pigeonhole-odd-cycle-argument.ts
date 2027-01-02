import type { ConceptualProblem } from "@/lib/problems/types";

export const pigeonholeOddCycleArgument: ConceptualProblem = {
  meta: {
    slug: "pigeonhole-odd-cycle-argument",
    title: "A Parity Argument for Why No Odd Cycle Can Have Every Edge Cut",
    course: "quantum-algorithms-ii",
    lesson: "quantum-computing/quantum-algorithms-ii/qaoa-a-worked-max-cut-example",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["qaoa", "graph-theory"],
    prerequisites: ["quantum-computing/quantum-algorithms-ii/qaoa-a-worked-max-cut-example"],
  },
  question: {
    type: "conceptual",
    prompt: "The triangle's pigeonhole argument (3 vertices, 2 colors, some edge must match) does not carry over directly to a 5-cycle. Give a parity argument for why no odd cycle can ever have every edge cut.",
    placeholder: "Think about what a 2-coloring of a cycle looks like as you go around it...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["alternat", "go around", "around the cycle", "return to start", "back to the start", "wraps around", "every other", "flip color", "flip colour", "switch", "change side", "changes side", "first and last", "abab", "a b a b", "red blue red", "must have different", "must differ", "neighbours differ", "opposite colour", "opposite color", "change each step", "colors must change", "change group", "mod 2", "swaps", "colour changes", "color changes", "all the way round", "all the way around", "cross an edge", "going around", "colour flips", "color flips", "cant alternate"],
        missingFeedback:
          "Describe the coloring you would need. Walk the cycle edge by edge and say what color each vertex has to be relative to the last one.",
      },
      {
        phrases: ["odd number", "odd length", "odd count", "odd n", "parity", "contradict", "mismatch", "two different colors", "both colors", "wrong color", "can't return", "cannot return", "inconsistent", "get the same color", "get the same colour", "end up the same color", "end up the same colour", "even number of flips", "even number of times", "ends are both", "even number", "n is even", "n even", "length is even", "vertex is even", "be even", "need an even", "length is odd", "n is odd", "odd ring", "closing edge", "last edge", "get same colour", "get same color", "neighbours matching", "next to another of the same", "edge is not cut", "is odd so", "odd loop", "odd circle"],
        missingFeedback:
          "You have the coloring pattern. Now close the loop and say what goes wrong at the final edge, and what it is about the length of the cycle that forces it.",
      },
    ],
    incorrectFeedback: "Restating the triangle case does not generalize it. Try to two-color the whole cycle so that every edge is cut, working vertex by vertex, and watch what happens at the moment the loop closes on itself.",
    partialFeedback: "Now describe the clash at the last vertex, and say which property of the loop's size is responsible for it.",
    modelAnswers: [
      "To cut every edge the colors have to alternate as you go around the cycle. Around an odd cycle that alternation cannot close up: when you return to the start you need the first vertex to be both colors at once, which is a contradiction.",
      "Every other vertex gets the opposite color, so going around an odd length loop you come back to the starting vertex with the wrong color. The parity does not work out, so at least one edge must join two vertices of the same color.",
    ],
  },
  hints: [
    { text: "To cut an edge, what must be true of its two endpoint colors? Walk vertex by vertex around the loop imposing that condition." },
    { text: "Track which color you are forced to give vertex k. What determines it?" },
    { text: "The walk eventually arrives back where it began. Compare the color demanded there with the color you gave that vertex at the outset." },
  ],
  solution: {
    steps: [
      { description: "Cutting every edge of a cycle requires adjacent vertices to always differ, i.e. colors must strictly alternate around the cycle." },
      { description: "Starting at vertex 0 with color A, alternating gives vertex k color A if k is even, B if k is odd." },
      { description: "For an odd cycle of length n, vertex n (which equals vertex 0) would need color B, since n is odd, contradicting vertex 0's own color A." },
    ],
    finalAnswer: "Alternating colors around an odd cycle forces a contradiction at the point where it closes back on itself, so no odd cycle can have every edge cut.",
  },
  explanation: {
    correctIdea: "This is the standard fact that odd cycles are not bipartite. The parity argument covers any odd length, where the triangle's pigeonhole argument covers only 3 vertices.",
    whyCorrect: "This directly explains why the triangle result generalizes, rather than being a coincidence of having exactly 3 vertices.",
    whyWrong: ["Restricting the argument to 'small cycles only' misses that the same parity contradiction applies at any odd length, not just 3."],
  },
};
