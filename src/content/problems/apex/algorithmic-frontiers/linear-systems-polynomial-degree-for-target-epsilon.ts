import type { NumericProblem } from "@/lib/problems/types";

const kappa = 2;
const epsilon = 0.001;
const value = Math.ceil(kappa * Math.log(1 / epsilon));

export const linearSystemsPolynomialDegreeForTargetEpsilon: NumericProblem = {
  meta: {
    slug: "linear-systems-polynomial-degree-for-target-epsilon",
    title: "Polynomial Degree for a Target Inversion Accuracy",
    course: "algorithmic-frontiers",
    lesson: "apex/algorithmic-frontiers/applications-eigenvalues-and-linear-systems",
    difficulty: "master",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["quantum-linear-systems", "qsvt", "condition-number", "hhl"],
    prerequisites: ["apex/algorithmic-frontiers/applications-eigenvalues-and-linear-systems"],
  },
  question: {
    type: "numeric",
    prompt:
      "This lesson's worked example has condition number $\\kappa = 2$. Using the lesson's simplified degree estimate for the polynomial approximating $c/x$ to accuracy $\\epsilon$ on $[1/\\kappa,1]$, degree ≈ $\\kappa\\cdot\\ln(1/\\epsilon)$, what whole number (rounding up) does the estimate give for $\\epsilon = 0.001$?",
    inputHint: "an integer",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0,
    incorrectFeedback: "Compute $\\kappa\\cdot\\ln(1/\\epsilon)$ with $\\kappa = 2$ and $\\epsilon = 0.001$, then round up to the nearest integer, since a polynomial degree can't be fractional.",
    nearMisses: [
      {
        value: kappa * Math.log(1 / epsilon),
        tolerance: 0.05,
        feedback: "That is the raw estimate before rounding. A polynomial degree is a whole number, and the question asks you to round up.",
      },
      {
        value: Math.floor(kappa * Math.log(1 / epsilon)),
        feedback: "You rounded down. The question asks for the estimate rounded up. The estimate is a scaling guide, not a sharp accuracy threshold.",
      },
      {
        value: Math.ceil(kappa * Math.log2(1 / epsilon)),
        feedback: "That uses log base 2. The lesson's estimate is stated with the natural log, $\\ln(1/\\epsilon)$.",
      },
      {
        value: Math.ceil(kappa * Math.log10(1 / epsilon)),
        feedback: "That uses log base 10. The lesson's estimate is stated with the natural log, $\\ln(1/\\epsilon)$.",
      },
    ],
  },
  hints: [
    { text: "The lesson uses the simplified estimate degree ≈ $\\kappa\\cdot\\ln(1/\\epsilon)$; the full bound is $O(\\kappa \\log(\\kappa/\\epsilon))$." },
    { text: "$\\ln(1/0.001) = \\ln(1000) \\approx 6.9078$." },
    { text: "Multiply by $\\kappa$, then round up to a whole number, as the question asks." },
  ],
  solution: {
    steps: [
      { description: "The lesson's stated estimate is degree ≈ $\\kappa\\cdot\\ln(1/\\epsilon)$, reflecting that a worse-conditioned A (larger $\\kappa$) pushes the approximation domain $[1/\\kappa,1]$ closer to 1/x's unbounded singularity at 0, requiring a higher-degree polynomial." },
      { description: "Plugging in $\\kappa = 2$ and $\\epsilon = 0.001$: degree ≈ $2\\times \\ln(1000) \\approx 2\\times  6.9078 \\approx 13.82$." },
      { description: "Rounding up to a whole number: 14." },
      { description: "Read 14 as a scaling estimate, not an exact minimum. A polynomial approximating $1/x$ is odd, so a circuit uses an odd degree, and the smallest one that reaches the target depends on the constant $c$. For $c = 1/(2\\kappa)$, degree 13 already has error below 0.001." },
    ],
    finalAnswer: `degree ≈ ${value}`,
  },
  explanation: {
    correctIdea: "The polynomial degree needed to approximate $1/x$ on a $\\kappa$-dependent truncated interval scales with both $\\kappa$ and the target accuracy: a concrete, computable resource cost, not just a qualitative claim.",
    whyCorrect: "This is exactly the quantitative dependence the lesson's regularization discussion establishes: $\\kappa$ sets how close to the unbounded singularity at $x = 0$ the approximation must remain valid.",
    whyWrong: ["The full bound is $O(\\kappa \\log(\\kappa/\\epsilon))$, which carries an extra $\\log \\kappa$ inside the logarithm; this problem asks for the simplified estimate $\\kappa\\cdot\\ln(1/\\epsilon)$ only. Using log base 10 or log base 2 instead of the natural log, or forgetting to round up, both give a degree that doesn't actually match the lesson's stated $\\ln(1/\\epsilon)$ scaling."],
  },
};
