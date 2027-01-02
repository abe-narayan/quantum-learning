import type { ConceptualProblem } from "@/lib/problems/types";

export const crosstalkVsT1T2Distinction: ConceptualProblem = {
  meta: {
    slug: "crosstalk-vs-t1t2-distinction",
    title: "Crosstalk vs. T₁/T₂: A Structural Difference",
    course: "noise-decoherence-and-scaling",
    lesson: "quantum-hardware/noise-decoherence-and-scaling/crosstalk",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["crosstalk", "conceptual"],
    prerequisites: ["quantum-hardware/noise-decoherence-and-scaling/crosstalk"],
  },
  question: {
    type: "conceptual",
    prompt: "Explain why crosstalk is structurally different from $T_1/T_2$ decoherence, specifically in terms of how many qubits each error type fundamentally involves.",
    placeholder: "T₁/T₂ are properties of... while crosstalk fundamentally requires...",
  },
  answer: {
    type: "conceptual",
    asWritten: ["one"],
    requiredConceptGroups: [
      {
        phrases: ["single qubit", "one qubit and its", "one qubit phenomenon", "one qubit crosstalk", "one qubit losing", "one vs two", "just 1 qubit", "per qubit", "by itself", "lone qubit", "own environment", "for one qubit alone", "properties of one qubit", "lonely qubit", "totally alone", "all alone", "on its own", "within one", "t1 with just one qubit", "one qubit vs", "one vs", "one qubit and environment", "one qubit with its environment", "decoherence doesnt", "qubit quantities", "t1/t2 1 qubit", "each qubit individually", "one qubit effect"],
        missingFeedback:
          "Start with $T_1$ and $T_2$. Say how many qubits you need in order to define and measure them at all.",
      },
      {
        phrases: ["multi-qubit", "two qubits", "neighboring", "spectator", "second qubit", "another qubit", "at least two", "between qubits", "2 or more", "multiple qubits", "each other", "neighbour", "two or more", "needs 2", "needs two", "takes two", "pair of qubits", "a pair", "to another", "two of them", "minimum two", "more qubits", "cant even have crosstalk", "cant have crosstalk", "cannot have crosstalk", "no crosstalk with one", "involves two", "between two"],
        missingFeedback:
          "Say what crosstalk needs, unlike $T_1$ and $T_2$, before it can even be defined, and name the second party involved.",
      },
    ],
    incorrectFeedback: "Address both error types explicitly: what $T_1/T_2$ are properties of, and what crosstalk fundamentally requires that $T_1/T_2$ does not.",
    partialFeedback: "Good. Now make the structural point explicit: one of the two is still defined and measurable on a chip with nothing else on it, and the other has no meaning there at all.",
    modelAnswers: [
      "T1 and T2 are properties of one qubit and its own environment; you can measure them on a single qubit sitting completely alone. Crosstalk cannot even be defined that way: it needs at least two qubits, a target and a spectator, so the difference is structural.",
      "Decoherence is a one qubit phenomenon. Crosstalk is fundamentally multi-qubit, involving a neighboring qubit that gets disturbed when you drive another one.",
    ],
  },
  hints: [
    { text: "$T_1/T_2$ describe how a qubit couples to its surroundings, and they stay defined even when nothing else sits on the chip." },
    { text: "In this lesson's case, crosstalk needs a driven qubit and at least one bystander for the drive to leak into." },
    { text: "Ask whether the difference is one of size (how big the numbers come out) or one of kind (whether the quantity exists at all)." },
  ],
  solution: {
    steps: [
      { description: "$T_{1}$ and $T_{2}$ are properties of a single qubit's coupling to its own environment, well-defined and measurable even for one isolated qubit with no other qubits nearby." },
      { description: "Crosstalk requires at least two qubits. In this lesson they are a target qubit being intentionally driven and a spectator qubit unintentionally disturbed." },
      { description: "A hypothetical single-qubit device would still have meaningful $T_{1}/T_{2}$ values, but the concept of crosstalk would not apply to it at all. That is the structural difference." },
    ],
    finalAnswer: "$T_1/T_2$ are single-qubit properties, measurable even in isolation; crosstalk requires at least two qubits, a target and a spectator. The difference is structural, not just quantitative.",
  },
  explanation: {
    correctIdea: "Crosstalk differs from $T_{1}/T_{2}$ in kind, and you can test that by counting how many qubits are needed to even define each effect.",
    whyCorrect: "$T_{1}$ and $T_{2}$ are defined by a qubit's coupling to its surroundings, which needs no second qubit. Crosstalk is defined as a disturbance passing between qubits, which cannot even be stated for a lone qubit. The difference is in what each quantity is a property of, not in how large it is.",
    whyWrong: ["Describing crosstalk as 'just a stronger form of decoherence' misses that it isn't reducible to any single-qubit environmental coupling at all."],
  },
};
