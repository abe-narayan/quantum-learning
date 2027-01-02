import type { NumericProblem } from "@/lib/problems/types";

const termCount = 50;
const promiseGap = 0.02;
const requiredPrecision = promiseGap / (3 * termCount);

export const localHamiltonianVerificationPrecisionUnionBound: NumericProblem = {
  meta: {
    slug: "local-hamiltonian-verification-precision-union-bound",
    title: "Per-Term Precision for Local Hamiltonian Verification",
    course: "quantum-complexity-theory",
    lesson: "apex/quantum-complexity-theory/the-local-hamiltonian-problem",
    difficulty: "intermediate",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["local-hamiltonian", "qma-membership", "union-bound", "precision"],
    prerequisites: ["apex/quantum-complexity-theory/the-local-hamiltonian-problem"],
  },
  question: {
    type: "numeric",
    prompt:
      "A Local Hamiltonian instance has $m = 50$ local terms and promise gap $b-a = 0.02$. Arthur is handed many identical copies of one state and estimates each term separately, as in the lesson's honest-Merlin budget. He needs the sum of his $m$ per-term estimation errors to stay below $(b-a)/3$ in the worst case, and he allows every term the same error. What additive precision $\\varepsilon$ does each term need?",
    inputHint: "as a decimal, to 6 decimal places",
  },
  answer: {
    type: "numeric",
    value: requiredPrecision,
    tolerance: 0.0000005,
    incorrectFeedback:
      "Start from the budget, $(b-a)/3$, not the whole gap. In the worst case all $m$ errors point the same way, so $m$ times $\\varepsilon$ has to fit inside that budget.",
    nearMisses: [
      {
        value: promiseGap / termCount,
        tolerance: 0.000002,
        feedback:
          "You divided by m but dropped the factor of 3. Without it the summed error can reach the full promise gap, leaving no margin either side of the decision threshold.",
      },
      {
        value: promiseGap / 3,
        tolerance: 0.00002,
        feedback: "That is the whole error budget. It has to be shared across all $m = 50$ terms, not handed to each term in full.",
      },
    ],
  },
  hints: [
    { text: "The lesson's argument splits a total error budget of $(b-a)/3$ evenly across all $m$ terms." },
    { text: "The worst case is all $m$ errors pointing the same way. What must $m$ times $\\varepsilon$ stay under?" },
    { text: "Set $m\\varepsilon = (b-a)/3$ and solve for $\\varepsilon$." },
  ],
  solution: {
    steps: [
      { description: "The estimate needs the total error across all $m$ per-term estimates to stay below $(b-a)/3$, leaving margin on both sides of the $(a+b)/2$ decision threshold." },
      { description: "Splitting that budget evenly across $m$ terms gives each term an allowed error of $\\varepsilon = (b-a)/(3m)$." },
      { description: "$\\varepsilon = \\dfrac{0.02}{3 \\times 50} = \\dfrac{0.02}{150} \\approx 0.0001333$" },
    ],
    finalAnswer: `ε ≈ ${requiredPrecision.toFixed(7)}`,
  },
  explanation: {
    correctIdea:
      "Estimating the energy term by term, from identical copies of one state, needs each of the $m$ per-term estimates accurate to within $(b-a)/(3m)$, so that the worst-case sum of $m$ errors still stays inside $(b-a)/3$ of the true total. A cheating prover need not send identical copies, which is why the membership proof picks the term to test at random on each copy.",
    whyCorrect:
      "Because the $m$ terms' errors could in the worst case all point the same direction, the total error is bounded by $m$ times the per-term error; requiring that total to be below $(b-a)/3$ forces the per-term bound $(b-a)/(3m)$.",
    whyWrong: [
      "Using $\\varepsilon=(b-a)/m$ ignores the factor of 3 margin needed to leave room around the decision threshold.",
      "Using $\\varepsilon=(b-a)/3$ ignores that this budget must be split across all $m$ terms, not given to each term in full.",
    ],
  },
};
