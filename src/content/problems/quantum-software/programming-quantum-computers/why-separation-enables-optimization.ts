import type { ConceptualProblem } from "@/lib/problems/types";

export const whySeparationEnablesOptimization: ConceptualProblem = {
  meta: {
    slug: "why-separation-enables-optimization",
    title: "Why Build-Then-Run Enables Circuit Optimization",
    course: "programming-quantum-computers",
    lesson: "quantum-software/programming-quantum-computers/circuit-representation-in-code",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["circuit-representation", "conceptual"],
    prerequisites: ["quantum-software/programming-quantum-computers/circuit-representation-in-code"],
  },
  question: {
    type: "conceptual",
    prompt: "Explain why representing a circuit as a data structure (a list of instructions) makes it possible to optimize the circuit before running it, in a way that immediate gate-by-gate execution would not.",
    placeholder: "Because the circuit is a list of instructions that can be inspected...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "inspect", "look at all", "read all", "check all",
          "all the instructions", "rewrite the whole", "held as data",
          "examine it first", "examined first", "examine", "rewritten", "rewrite", "edited", "simplify",
          "reorder", "combine gates", "merge", "cancel", "remove gates", "as a whole",
          "take out", "remove wasted", "read over", "read the whole", "transform", "can be changed",
          "optimisation requires", "optimization requires", "tidy", "make it shorter", "replacement",
          "pattern match", "redundant",
          "delete",
        ],
        missingFeedback:
          "Say what having the circuit sitting there as a structure lets you do to it before it runs. Be concrete about the operation.",
      },
      {
        phrases: [
          "already happened", "already done", "already run", "already applied", "already executed",
          "too late", "cannot undo", "can not undo", "can not take it back", "cant take it back",
          "cant undo", "can not go back", "no list to modify", "has nothing to", "nothing to work on",
          "never get to see", "one by one", "one at a time", "moment you call",
          "no equivalent intermediate",
          "look ahead", "see the whole", "whole circuit at once", "whole circuit before", "whole list", "whole plan", "full circuit before",
          "full list", "entire circuit before", "global view", "before any of it runs", "before anything runs",
          "before it runs", "before doing it", "never has the list",
          "before anything touches", "in advance", "no intermediate representation", "no lookahead", "no representation",
          "change the past", "already changed", "already acted", "can not be removed",
          "applied to the state at once",
          "before any unitary", "all the gates first", "taken back", "has no list",
          "ran each one right away",
        ],
        missingFeedback:
          "The advantage is half of it. The contrast: say what running each gate as it arrives leaves you with at the moment you would want to improve things.",
      },
    ],
    incorrectFeedback: "Two sides. Say what having the circuit sit around as data lets a tool do to it, and when that becomes possible relative to the moment any gate acts. Then say what the alternative design forecloses: if each call has already taken effect by the time the next line runs, what is there left for an optimizer to work on?",
    partialFeedback: "The contrast is still missing: with each call taking effect at once, there is no intermediate object for a rewriting pass to examine or change.",
    modelAnswers: [
      "Because the circuit is held as data, you can inspect the whole circuit at once before any of it runs, and rewrite it: merge adjacent gates, cancel inverses, reorder. With immediate execution the gates have already happened by the time you would want to change them, and there is no list to modify.",
      "A list of instructions can be examined first and rewritten as a whole. Gate-by-gate execution leaves nothing to work on, because each step already happened and you cannot undo it.",
    ],
  },
  hints: [
    { text: "A recorded sequence of gates can be examined and rewritten (dropping a redundant pair, say) before any of them act." },
    { text: "With each call taking effect at once, when would you get the chance to rewrite anything?" },
    { text: "Compilation & Hybrid Algorithms' transpilation step is this kind of pre-execution circuit rewriting." },
  ],
  solution: {
    steps: [
      { description: "Because a circuit-as-data representation is a complete list of instructions, an optimizer can examine that whole list before any of it runs, spotting and removing two adjacent gates that cancel out, for instance." },
      { description: "With immediate gate-by-gate execution (Quantum Gates & Circuits' direct approach), each gate's effect on the state happens the instant the code executes it, so there is no intermediate representation to inspect or rewrite first." },
      { description: "That is what makes Compilation & Hybrid Algorithms' transpilation and optimization step possible: it operates on the circuit-as-data representation, before execution." },
    ],
    finalAnswer: "A data representation can be inspected and rewritten as a whole before running; immediate execution has no equivalent intermediate structure to optimize.",
  },
  explanation: {
    correctIdea: "A circuit held as data can be rewritten as a whole before any gate runs. With immediate execution the gates have already happened.",
    whyCorrect: "Optimization needs something to look at. Holding the circuit as data hands a rewriting pass the whole sequence before any of it acts, so canceling gates or re-routing becomes possible; executing each call immediately destroys that opportunity before it exists.",
    whyWrong: ["Saying a data representation is 'more flexible' without identifying the specific mechanism, a rewritable list existing before execution, misses the reason."],
  },
};
