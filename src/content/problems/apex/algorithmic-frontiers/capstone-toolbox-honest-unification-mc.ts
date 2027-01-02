import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const capstoneToolboxHonestUnificationMc: MultipleChoiceProblem = {
  meta: {
    slug: "capstone-toolbox-honest-unification-mc",
    title: "What QSVT Does and Doesn't Prove",
    course: "algorithmic-frontiers",
    lesson: "apex/algorithmic-frontiers/capstone-the-toolbox-that-ate-quantum-algorithms",
    difficulty: "master",
    estimatedMinutes: 6,
    problemType: "multiple-choice",
    tags: ["capstone", "synthesis", "qsvt", "block-encoding"],
    prerequisites: [
      "apex/algorithmic-frontiers/the-quantum-singular-value-transformation",
      "apex/algorithmic-frontiers/applications-eigenvalues-and-linear-systems",
    ],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "This capstone shows Grover's algorithm, Hamiltonian simulation, and linear-systems solving are all QSVT with a different polynomial $P(x)$. Which statement about this unification is the capstone's actual claim?",
    options: [
      {
        id: "a",
        text: "QSVT explains each algorithm as an instance of one construction and sometimes improves its scaling, while finding block encodings and good polynomial approximations stays research work",
      },
      {
        id: "b",
        text: "QSVT unifies the constructions, and because the construction they share is identical, each ends up with the same query complexity once implemented",
      },
      {
        id: "c",
        text: "QSVT usually supplies the polynomial for a target function automatically; what remains hard is building a block encoding of the matrix",
      },
      {
        id: "d",
        text: "QSVT re-derives the three algorithms but improves on none of them, since a unification generally cannot outperform what it unifies",
      },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "The capstone's own comparison shows otherwise. Grover-via-QSVT reproduces $\\Theta(\\sqrt{N})$, which was already optimal, while QSVT-based Hamiltonian simulation beats first-order Trotter in asymptotic scaling. The construction is shared; the costs are not.",
      c: "Building a block encoding is indeed hard, but the polynomial does not come for free either. QSVT realises a feasible polynomial as a circuit; producing that polynomial for a new target function is approximation-theory work nothing here automates.",
      d: "Too modest in one direction. QSVT-based Hamiltonian simulation improves on first-order Trotter's scaling, so the framework does more than restate what it absorbs, even though it does not improve everything it touches.",
    },
    defaultIncorrectFeedback:
      "The calibrated claim sits between two overclaims: that the framework flattens these algorithms into one cost, and that it makes designing a new algorithm automatic. Say what it does deliver, and what it leaves open.",
  },
  hints: [
    { text: "Test each statement against the three algorithms one at a time: what did each cost before it was written as QSVT, and what does it cost after?" },
    { text: "Use two cases for that test. Grover search was already optimal at order $\\sqrt{N}$ queries. Hamiltonian simulation is compared in the capstone with an earlier method, first-order Trotter." },
    { text: "Now imagine applying QSVT to a new problem. List what you must have in hand before the theorem gives you a circuit, and ask whether the theorem supplies each item." },
  ],
  solution: {
    steps: [
      { description: "The capstone frames QSVT as an organizing principle and design tool, not a magic wand." },
      { description: "It explicitly lists what remains hard: constructing an efficient block encoding for a new matrix, and finding a good polynomial approximation for a new target function." },
      { description: "It also shows the unification does not equalize costs: Grover-via-QSVT matches (not beats) $\\Theta(\\sqrt{N})$, while QSVT-based Hamiltonian simulation beats first-order Trotter's derived scaling." },
    ],
    finalAnswer: "QSVT unifies the constructions and sometimes improves their scaling, while finding block encodings and good polynomials stays open research work.",
  },
  explanation: {
    correctIdea: "All three algorithms apply a polynomial to the singular values of a block-encoded matrix, but each cost depends on the degree its polynomial needs and on the price of the block encoding, and the theorem supplies neither.",
    whyCorrect: "This mirrors the capstone's 'what is still open' section and its worked query-complexity comparison.",
    whyWrong: [
      { optionId: "b", text: "Flattens the costs. Grover-via-QSVT reproduces $\\Theta(\\sqrt{N})$ while QSVT-based Hamiltonian simulation beats first-order Trotter: the construction unifies, the query complexities do not." },
      { optionId: "c", text: "Treats polynomial design as solved. A block encoding buys circuit realizability once a feasible polynomial is in hand; it does not hand you the approximation." },
      { optionId: "d", text: "Understates the result. The framework is not merely a restatement: for Hamiltonian simulation it delivers a better asymptotic cost than the construction it absorbs." },
    ],
  },
};
