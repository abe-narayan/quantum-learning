import type { NumericProblem } from "@/lib/problems/types";

const p = 0.1;
const expectationAtLambda1 = Math.pow(1 - p, 1);
const expectationAtLambda3 = Math.pow(1 - p, 3);
const extrapolatedToZeroNoise = 1.5 * expectationAtLambda1 - 0.5 * expectationAtLambda3;

export const zeroNoiseExtrapolationAtP01: NumericProblem = {
  meta: {
    slug: "zero-noise-extrapolation-at-p-0-1",
    title: "Zero-Noise Extrapolation at p = 0.1",
    course: "compilation-and-hybrid-algorithms",
    lesson: "quantum-software/compilation-and-hybrid-algorithms/quantum-error-mitigation",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["quantum-error-mitigation", "zero-noise-extrapolation"],
    prerequisites: ["quantum-software/compilation-and-hybrid-algorithms/quantum-error-mitigation"],
  },
  question: {
    type: "numeric",
    prompt:
      "For a traceless observable under a per-unit depolarizing noise strength $p=0.1$, $\\langle O\\rangle(\\lambda)=(1-p)^\\lambda\\langle O\\rangle_{\\text{ideal}}$ with $\\langle O\\rangle_{\\text{ideal}}=1$. Using the two measured noise levels $\\lambda=1$ and $\\lambda=3$, apply the two-point extrapolation formula $\\langle O\\rangle(0)\\approx\\frac32\\langle O\\rangle(1)-\\frac12\\langle O\\rangle(3)$. What is the extrapolated zero-noise estimate?",
    inputHint: "as a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: extrapolatedToZeroNoise,
    tolerance: 0.001,
    incorrectFeedback:
      "First compute $\\langle O\\rangle(1)=(0.9)^1$ and $\\langle O\\rangle(3)=(0.9)^3$, then plug both into $(3\\langle O\\rangle(1)-\\langle O\\rangle(3))/2$.",
    nearMisses: [
      { value: 1, feedback: "The true ideal value is 1, but a two-point linear fit to an exponential decay cannot reach it exactly. The small shortfall is the $O(p^{2})$ curvature the fit discards." },
      { value: 0.9, tolerance: 0.002, feedback: "0.9 is the raw $\\lambda = 1$ measurement, before any extrapolation." },
      { value: 0.729, tolerance: 0.002, feedback: "0.729 is the $\\lambda = 3$ measurement, the deliberately noisier one. Extrapolation combines both to reach back toward $\\lambda = 0$." },
    ],
  },
  hints: [
    { text: "$\\langle O\\rangle(1) = (1-0.1)^1 = 0.9$." },
    { text: "$\\langle O\\rangle(3) = (1-0.1)^3 = 0.729$." },
    { text: "Put both values into $\\frac32\\langle O\\rangle(1)-\\frac12\\langle O\\rangle(3)$. As a check, the result should be larger than both measured values, because the noise has shrunk each of them." },
  ],
  solution: {
    steps: [
      { description: "Compute the two noisy measurements from the exponential decay formula.", latex: "\\begin{gathered} \\langle O\\rangle(1)=(0.9)^1=0.9, \\\\ \\langle O\\rangle(3)=(0.9)^3=0.729 \\end{gathered}" },
      { description: "Apply the two-point linear extrapolation formula to those two values.", latex: "\\begin{aligned} \\langle O\\rangle(0) &\\approx \\tfrac32(0.9) - \\tfrac12(0.729) \\\\ &= 1.35 - 0.3645 \\\\ &= 0.9855 \\end{aligned}" },
      { description: "This lands close to, but not exactly at, the true ideal value 1. The residual of about 1.45% is the $O(p^{2})$ curvature the linear fit drops, larger than the lesson's own $p = 0.05$ case (about 0.37%) because the residual scales roughly with $p^{2}$, and $(0.1/0.05)^{2} = 4$." },
    ],
    finalAnswer: `≈ ${extrapolatedToZeroNoise.toFixed(4)}`,
  },
  explanation: {
    correctIdea:
      "A straight line through the values at $\\lambda = 1$ and $\\lambda = 3$, extended to $\\lambda = 0$, removes the first-order error. What is left comes from the curvature of $(1-p)^\\lambda$.",
    whyCorrect: "Evaluating $(1-p)^\\lambda$ at $\\lambda = 1$ and $\\lambda = 3$ gives two points on the noise-amplification curve, and the straight line through them, extended back to $\\lambda = 0$, is the mitigated estimate. The lesson runs the same two-point procedure at $p = 0.05$.",
    whyWrong: [
      "Answering exactly 1 forgets that the two-point formula is only a linear approximation to the true exponential decay. It gets close, not exact, and the gap grows as p grows.",
      "Answering 0.9 (just $\\langle O\\rangle(1)$, the raw unmitigated measurement) skips the extrapolation step entirely.",
    ],
  },
};
