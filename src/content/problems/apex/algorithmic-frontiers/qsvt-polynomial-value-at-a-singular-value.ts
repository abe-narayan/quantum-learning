import type { NumericProblem } from "@/lib/problems/types";

const sigma = 0.5;
const value = 1 - (sigma * sigma) / 2 + (sigma * sigma * sigma * sigma) / 24;

export const qsvtPolynomialValueAtASingularValue: NumericProblem = {
  meta: {
    slug: "qsvt-polynomial-value-at-a-singular-value",
    title: "Evaluating a QSVT Polynomial at a Singular Value",
    course: "algorithmic-frontiers",
    lesson: "apex/algorithmic-frontiers/the-quantum-singular-value-transformation",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["qsvt", "quantum-signal-processing", "block-encoding"],
    prerequisites: ["apex/algorithmic-frontiers/the-quantum-singular-value-transformation"],
  },
  question: {
    type: "numeric",
    prompt:
      "Suppose QSVT applies the degree-4 polynomial $P(x) = 1 - x^2/2 + x^4/24$ (this lesson's worked-example polynomial, standing in for a truncated Jacobi-Anger approximant) to a block-encoded Hermitian matrix $A$ that has a singular value $\\sigma = 0.5$. According to the QSVT main theorem, what is $P(\\sigma)$, the value the corresponding term of $P(A)$ contributes, to three decimal places?",
    inputHint: "as a decimal, three decimal places",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.0005,
    incorrectFeedback: "Substitute $\\sigma = 0.5$ directly into $P(x) = 1-x^2/2+x^4/24$: compute $x^2 = 0.25$ and $x^4 = 0.0625$ first, then combine.",
    nearMisses: [
      {
        value: 1 - (sigma * sigma) / 2,
        tolerance: 0.0005,
        feedback: "You stopped at the quadratic term. The $x^4/24$ term is small but the question asks for three decimal places, and it moves the third one.",
      },
      {
        value: 1,
        feedback: "That treats P as the constant polynomial 1. Both correction terms contribute at $\\sigma = 0.5$.",
      },
      {
        value: 1 + (sigma * sigma) / 2 + (sigma * sigma * sigma * sigma) / 24,
        tolerance: 0.0005,
        feedback: "The quadratic term is subtracted, not added: $P(x) = 1 - x^2/2 + x^4/24$, the alternating truncation of cos.",
      },
    ],
  },
  hints: [
    { text: "This $P$ is even, so the QSVT main theorem gives $\\sum_i P(\\sigma_i)|v_i\\rangle\\langle v_i|$: you need $P$ evaluated at this one $\\sigma$, just as at the single-qubit signal $x = \\sigma$." },
    { text: "$\\sigma = 0.5$, so $\\sigma^2 = 0.25$ and $\\sigma^4 = 0.0625$." },
    { text: "Divide $\\sigma^2$ by 2 and $\\sigma^4$ by 24, then combine with the leading 1, watching the alternating signs: the quadratic term subtracts, the quartic adds back." },
  ],
  solution: {
    steps: [
      { description: "By the QSVT main theorem, the term for singular value $\\sigma$ contributes $P(\\sigma)$ to $P(A)$: the value of the same polynomial at the single-qubit signal $x = \\sigma$. (Since $P(1)$ is not ±1, this $P$ is realized by combining two phase sequences, not by one.)" },
      { description: "Compute $\\sigma^2 = 0.25$ and $\\sigma^4 = 0.0625$ for $\\sigma = 0.5$.", latex: "\\sigma^2=0.25,\\qquad \\sigma^4=0.0625" },
      { description: "Substitute: $P(0.5) = 1 - 0.25/2 + 0.0625/24 = 1 - 0.125 + 0.0026042$.", latex: "P(0.5)=1-0.125+0.0026042\\approx0.878" },
    ],
    finalAnswer: `P(0.5) ≈ ${value.toFixed(3)}`,
  },
  explanation: {
    correctIdea: "QSVT guarantees that whatever polynomial the underlying QSP phases realize gets applied, unchanged, to every one of A's singular values independently.",
    whyCorrect: "0.878 sits close to $\\cos(0.5) \\approx 0.8776$, as expected: P is a degree-4 truncation of the Taylor series for cos, so the gap is truncation error, not a mistake.",
    whyWrong: ["Answering exactly 1 would ignore the $-x^2/2$ and $+x^4/24$ correction terms entirely, treating P as if it were the constant polynomial 1."],
  },
};
