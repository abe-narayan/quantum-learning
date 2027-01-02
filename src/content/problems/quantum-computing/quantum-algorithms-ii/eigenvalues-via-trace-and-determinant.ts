import type { ConceptualProblem } from "@/lib/problems/types";

export const eigenvaluesViaTraceAndDeterminant: ConceptualProblem = {
  meta: {
    slug: "eigenvalues-via-trace-and-determinant",
    title: "Finding H's Eigenvalues from Trace and Determinant",
    course: "quantum-algorithms-ii",
    lesson: "quantum-computing/quantum-algorithms-ii/vqe-a-worked-toy-example",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["vqe", "eigenvalues"],
    prerequisites: ["quantum-computing/quantum-algorithms-ii/vqe-a-worked-toy-example"],
  },
  question: {
    type: "conceptual",
    prompt: "For $H=0.6Z+0.8X$, use its trace (0) and determinant ($-1$) to find its eigenvalues via the characteristic equation $\\lambda^2-(\\text{trace})\\,\\lambda+(\\det)=0$, without using the general $\\sqrt{a^2+b^2+c^2}$ shortcut.",
    placeholder: "Substitute trace=0, det=-1 into the characteristic equation...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      // "λ^2" stripped to the bare token "2" and "+1"/"-1"/"±1" all stripped to
      // the bare token "1", so both groups matched any answer that happened to
      // contain those digits. "λ²" and "±" survive only as literal substrings
      // (they strip to nothing), which is exactly the tight match wanted here.
      {
        phrases: ["lambda^2", "lambda²", "lambda squared", "λ²", "characteristic equation", "characteristic polynomial", "quadratic", "x^2", "x squared", "l^2", "lambda2", "lambda*lambda", "lambda times lambda", "middle term"],
        missingFeedback:
          "Substitute the two given numbers into the equation the question hands you, and write the resulting polynomial down before you solve anything.",
        anchors: {
          "λ²": "Written in symbols, the squared eigenvalue strips to nothing; spelling it as lambda^2 would strip to the bare digit 2 and match any answer containing it. The raw glyphs are the tight test.",
        },
      },
      {
        phrases: ["plus or minus 1", "plus or minus one", "=1, -1", "={+1, -1}", "plus and minus 1", "or minus one", "plus one and minus one", "plus one, minus one", "=-1, 1", "=+1, -1", "=-1, +1", "±", "+1 and -1", "+1 and −1", "-1 and +1", "−1 and +1", "1 and -1", "1 and −1", "1 or -1", "1 or −1", "+-", "+/-", "-1 and 1", "roots 1, -1"],
        missingFeedback:
          "You have set the equation up. Now solve it and state both roots explicitly, then say which one is the ground energy.",
        anchors: {
          "+-": "The plus-minus sign as typed on a phone. It strips to nothing and is matched raw.",
          "+/-": "The other typed form of the plus-minus sign, matched raw.",
          "±": "The plus-minus sign strips to nothing and is matched raw. It is the shortest way a student writes a pair of opposite eigenvalues.",
        },
      },
    ],
    // The equation itself says "minus one"; a reworded root phrase must not be
    // found in it.
    asWritten: ["minus"],
    incorrectFeedback: "The prompt rules out the $\\sqrt{a^2+b^2+c^2}$ shortcut and reading the answer off the Pauli coefficients. Use the route asked for: substitute the two given numbers into the degree-two equation and solve it.",
    partialFeedback: "Now state the two resulting eigenvalues.",
    modelAnswers: [
      "Put trace 0 and determinant -1 into the characteristic equation: lambda^2 - 0*lambda + (-1) = 0, so lambda squared equals 1. That gives lambda = +1 and -1, so E0 = -1.",
      "The characteristic polynomial is lambda squared minus the trace times lambda plus the determinant, which here is lambda^2 - 1 = 0. That factors, giving eigenvalues 1 and -1.",
    ],
  },
  hints: [
    { text: "Put trace $=0$ and $\\det=-1$ into the equation in the question." },
    { text: "Which term drops out? Write down what is left." },
    { text: "Solve it, remembering that a square has two roots." },
  ],
  solution: {
    steps: [
      { description: "$\\lambda^2 -(0)\\lambda  +(-1) = 0$, i.e. $\\lambda^2 = 1$." },
      { description: "$\\lambda = +1$ or $\\lambda = -1$." },
    ],
    finalAnswer: "The characteristic equation is $\\lambda^2-1 = 0$, so the eigenvalues are +1 and −1 and $E_0 = -1$, matching the shortcut formula.",
  },
  explanation: {
    correctIdea: "The trace-and-determinant method is a completely general way to find 2×2 eigenvalues, independent of any Pauli-specific shortcut.",
    whyCorrect: "This is the general method a numerical 2×2 eigensolver uses, applied here by hand.",
    whyWrong: ["Using the $\\sqrt{a^2+b^2+c^2}$ shortcut without deriving it from the characteristic equation skips exactly what this question asks for."],
  },
};
