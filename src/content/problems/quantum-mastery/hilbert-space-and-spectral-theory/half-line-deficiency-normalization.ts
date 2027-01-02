import type { NumericProblem } from "@/lib/problems/types";

// n_+ deficiency solution for p on L^2(0,infinity): psi(x) = e^{-x}.
const normSquared = 0.5; // integral_0^infinity e^{-2x} dx = 1/2, computed in closed form below.

export const halfLineDeficiencyNormalization: NumericProblem = {
  meta: {
    slug: "half-line-deficiency-normalization",
    title: "Is the Deficiency Solution Normalizable?",
    course: "hilbert-space-and-spectral-theory",
    lesson: "quantum-mastery/hilbert-space-and-spectral-theory/hilbert-spaces-and-self-adjointness",
    difficulty: "master",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["self-adjointness", "deficiency-indices", "half-line"],
    prerequisites: ["quantum-mastery/hilbert-space-and-spectral-theory/hilbert-spaces-and-self-adjointness"],
  },
  question: {
    type: "numeric",
    prompt:
      "The $n_+$ deficiency solution for $\\hat p=-i\\,d/dx$ on $L^2(0,\\infty)$ is $\\psi(x)=e^{-x}$. Compute $\\|\\psi\\|^2 = \\int_0^\\infty |e^{-x}|^2\\,dx$.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: normSquared,
    tolerance: 0.01,
    incorrectFeedback:
      "Compute $\\int_0^\\infty e^{-2x}\\,dx$ directly: it's a standard exponential integral, $\\left[-e^{-2x}/2\\right]_0^\\infty$.",
    nearMisses: [
      { value: 1, feedback: "1 is $\\int_0^\\infty e^{-x}\\,dx$, forgetting that the norm squares the function first: the integrand is $e^{-2x}$, which decays twice as fast." },
      { value: 2, feedback: "2 inverts the fraction. Integrating $e^{-2x}$ divides by 2 rather than multiplying." },
      { value: 0, feedback: "0 is the value of the antiderivative at the upper limit alone; the value at $x = 0$ still has to be subtracted. The integrand $e^{-2x}$ is positive, so the integral is strictly positive." },
    ],
  },
  hints: [
    { text: "$|e^{-x}|^2 = e^{-2x}$ for real $x$." },
    { text: "$\\int_0^\\infty e^{-2x}\\,dx = \\left[-e^{-2x}/2\\right]_0^\\infty$." },
    { text: "Evaluate the bracket at both limits and subtract, upper minus lower. Watch the two minus signs." },
  ],
  solution: {
    steps: [
      { description: "Square the deficiency solution.", latex: "|e^{-x}|^2 = e^{-2x}" },
      {
        description: "Integrate over the half-line.",
        latex: "\\begin{aligned} \\int_0^\\infty e^{-2x}\\,dx &= \\left[-\\frac{1}{2}e^{-2x}\\right]_0^\\infty \\\\ &= 0 - \\left(-\\frac12\\right) = \\frac12 \\end{aligned}",
      },
    ],
    finalAnswer: "$\\|\\psi\\|^2 = 1/2$, so $\\psi(x)=e^{-x}$ is normalizable on $(0,\\infty)$, giving $n_+=1$.",
  },
  explanation: {
    correctIdea:
      "$e^{-x}$ decays on the half-line, so its $L^2$ norm converges. It belongs to $L^2(0,\\infty)$, which is why it counts toward the $n_+$ deficiency index.",
    whyCorrect:
      "The exponential integral $\\int e^{-2x}\\,dx$ converges because the integrand decays; this is the direct computation behind the lesson's claim $n_+=1$.",
    whyWrong: [
      "Confusing this with the companion solution $e^{+x}$, whose integral $\\int_0^\\infty e^{2x}\\,dx$ diverges ($n_-=0$). The two deficiency solutions behave oppositely, which is why the indices are unequal.",
    ],
  },
};
