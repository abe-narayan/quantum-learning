import type { NumericProblem } from "@/lib/problems/types";

const digitsOfPrecision = 6;
const epsilon = Math.pow(10, -digitsOfPrecision);
const bits = Math.log2(1 / epsilon);
const midCoefficient = 3.5;
const value = Math.round(midCoefficient * bits);

export const cliffordTRossSelingerTCountForEpsilon: NumericProblem = {
  meta: {
    slug: "clifford-t-ross-selinger-tcount-for-epsilon",
    title: "Ross-Selinger-Style T-Count for ε = 10⁻⁶",
    course: "simulation-and-compilation-frontiers",
    lesson: "apex/simulation-and-compilation-frontiers/clifford-t-synthesis-and-resource-counting",
    difficulty: "master",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["clifford-t", "t-count", "ross-selinger", "resource-estimation"],
    prerequisites: ["apex/simulation-and-compilation-frontiers/clifford-t-synthesis-and-resource-counting"],
  },
  question: {
    type: "numeric",
    prompt:
      "Using the Ross-Selinger-style near-optimal T-count scaling for compiling a single $R_{z}(\\theta)$ rotation, T-count $\\approx 3.5 \\times \\log_2(1/\\epsilon)$ (a planning coefficient halfway between the typical-case 3 and the worst-case 4 of Ross-Selinger synthesis), estimate the T-count needed to reach precision $\\epsilon = 10^{-6}$.",
    inputHint: "T gates, to the nearest whole number",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0,
    incorrectFeedback:
      "First compute $\\log_2(1/\\epsilon)$ for $\\epsilon = 10^{-6}$ (that's $6 \\times \\log_2 10 \\approx 19.93$ bits), then multiply by the coefficient 3.5 and round to the nearest whole number.",
    nearMisses: [
      {
        value: midCoefficient * digitsOfPrecision,
        tolerance: 0.4,
        feedback:
          "That treats the 6 decimal digits as the bit count. Precision in bits is $\\log_2(1/\\epsilon) \\approx 19.93$, about 3.32 times the digit count.",
      },
      {
        value: bits,
        tolerance: 0.4,
        feedback: "That is $\\log_2(1/\\epsilon)$ on its own. The scaling still has to be multiplied by the coefficient 3.5.",
      },
      {
        value: 3 * bits,
        tolerance: 0.6,
        feedback: "That uses the typical-case coefficient 3. The prompt asks for 3.5.",
      },
      {
        value: 4 * bits,
        tolerance: 0.6,
        feedback: "That uses the worst-case coefficient 4. The prompt asks for 3.5.",
      },
    ],
  },
  hints: [
    { text: "$\\log_2(1/\\epsilon) = \\log_2 10^6 = 6 \\times \\log_2 10$." },
    { text: "$\\log_2 10 \\approx 3.3219$, so $\\log_2(1/\\epsilon) \\approx 19.93$ bits." },
    { text: "Multiply that bit count by the coefficient 3.5 to get the T-count estimate." },
  ],
  solution: {
    steps: [
      { description: "$\\log_2(1/\\epsilon) = \\log_2(10^6) = 6\\times \\log_2(10) \\approx 6\\times  3.3219 \\approx 19.93$ bits." },
      { description: "T-count ≈ 3.5 × 19.93 ≈ 69.76, so about 70 T gates (the coefficient 3.5 sits between the typical-case 3 and the worst-case 4 of Ross-Selinger synthesis)." },
    ],
    finalAnswer: `about ${value} T gates`,
  },
  explanation: {
    correctIdea:
      "The Ross-Selinger-style near-optimal scaling is linear in $\\log_2(1/\\epsilon)$, with a small constant coefficient (about 3 for a typical angle, 4 at worst), so tightening precision by a fixed number of bits costs only a proportional handful more T gates.",
    whyCorrect:
      "This is dramatically cheaper than the illustrative generic Solovay-Kitaev-style estimate at the same precision, which raises the same bit count to the ~3.97 power instead of multiplying it by a small constant.",
    whyWrong: [
      "Using log10 instead of $\\log_2$ for 'bits of precision' gives the wrong input to the formula, since the formula is specifically stated in $\\log_2$.",
      "Forgetting to convert $\\epsilon = 10^{-6}$ to $\\log_2(1/\\epsilon)$ first (e.g. plugging in 6 directly) skips the actual bit-count computation the formula requires.",
    ],
  },
};
