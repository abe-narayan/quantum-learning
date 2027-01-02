import type { ConceptualProblem } from "@/lib/problems/types";

export const queryComplexityVsWallClock: ConceptualProblem = {
  meta: {
    slug: "query-complexity-vs-wall-clock",
    title: "What the Query Count Leaves Out",
    course: "quantum-algorithms-i",
    lesson: "quantum-computing/quantum-algorithms-i/capstone-comparing-quantum-advantage",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["quantum-advantage", "capstone"],
    prerequisites: ["quantum-computing/quantum-algorithms-i/capstone-comparing-quantum-advantage"],
  },
  question: {
    type: "conceptual",
    prompt: "Name one additional requirement, beyond a good query-complexity bound, that a real quantum algorithm needs before it can outperform a classical computer on a real task, and say why the query count does not include it.",
    placeholder: "Think about what 'one query to the oracle' actually costs to build in practice...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      // The first group names a requirement and the second says why the query
      // count leaves it out. No phrase may sit in both, or one idea would
      // satisfy the two.
      {
        phrases: ["oracle", "build", "construct", "compil", "implement", "synthesize", "efficient circuit", "data loading", "load the data", "loading data", "loading the data", "loading classical", "state preparation", "qram", "coherence", "circuit depth", "gate count", "gate speed", "gate time", "error correction", "fault toler", "fault-toler", "overhead", "qubit count", "enough qubits", "hardware", "noise", "noisy", "data into", "your data", "real gates", "reversible circuit", "must be prepared", "exploitable structure", "no structure", "structure a classical", "read out", "readout", "repetitions"],
        missingFeedback:
          "A query bound counts calls to something. Name that something, and say what still has to happen before you can make even one such call on a real machine.",
      },
      {
        phrases: ["real problem", "real function", "real-world", "real world", "actual function", "actual problem", "actual task", "genuine task", "useful problem", "function of interest", "separate requirement", "separate problem", "engineering problem", "assumed to be free", "assumes it is free", "treated as free", "practice", "isnt counted", "doesnt count", "does not include its cost", "does not include the cost", "does not include time","doesnt measure", "does not measure", "dont measure", "says nothing about", "only counts", "counts calls", "just assumes", "assumes you", "treats it as free", "wall-clock", "wall clock", "runtime", "not counted", "doesn't count", "does not count", "ignores", "left out", "leaves out", "omits", "not in the number", "not in the count", "how long that takes", "not charge", "blind to", "hides", "abstracts", "never shows up", "no weight", "neither of which enters", "treats f as a black box", "because f is a black box"],
        missingFeedback:
          "Now anchor the missing piece: say for what kind of task it has to be provided, or what else about a physical device the query count leaves out.",
      },
    ],
    incorrectFeedback: "Ask what the query-count theorems assume you already have, and what it takes to get one for a task someone cares about.",
    partialFeedback: "Name the thing the theorems hand you for nothing, and say why obtaining it is a whole engineering job of its own.",
    modelAnswers: [
      "You still need an efficient way to actually build the oracle circuit for the real function you care about. Query complexity treats one call to U_f as free, but in practice you have to compile it, and that cost can swamp the saving.",
      "Somebody has to construct U_f for the actual problem, on real hardware, with error correction and enough qubits. That is a separate engineering problem the query model assumes away.",
    ],
  },
  hints: [
    { text: "What does query complexity count, and what does it deliberately not count?" },
    { text: "For toy functions like parity, the uncounted part is trivial. Is that still true for a function someone cares about outside the classroom?" },
    { text: "Name the artifact you would have to engineer before the first query can even be made." },
  ],
  solution: {
    steps: [
      { description: "Query complexity theorems assume $U_f$ is simply given, with its cost not counted." },
      { description: "In practice, building an efficient $U_f$ for a real function of interest is a separate, often substantial engineering problem." },
      { description: "Without an efficient oracle construction, a favorable query count doesn't translate into an actual wall-clock speedup." },
    ],
    finalAnswer: "An efficient way to build $U_f$ for the function of interest. Query complexity alone assumes that construction is free.",
  },
  explanation: {
    correctIdea: "The gap between 'provably fewer oracle queries' and 'actually faster in practice' is exactly where oracle construction cost lives.",
    whyCorrect: "This matches the capstone lesson's explicit caveat about what 'quantum advantage' requires beyond the query-count theorems themselves.",
    whyWrong: ["Other real costs the query count leaves out, such as loading the input data into a quantum state, circuit depth against coherence time, or error-correction overhead, are also correct requirements. The grader accepts a named cost together with a note that the query count does not include it."],
  },
};
