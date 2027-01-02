import type { NumericProblem } from "@/lib/problems/types";

const n = 10000;
const p = 0.5;
const value = Math.sqrt(n * p * (1 - p));

export const shotNoiseStandardDeviation10000: NumericProblem = {
  meta: {
    slug: "shot-noise-standard-deviation-10000",
    title: "Shot-Noise Standard Deviation at 10,000 Shots",
    course: "programming-quantum-computers",
    lesson: "quantum-software/programming-quantum-computers/writing-your-first-circuit",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["shot-noise"],
    prerequisites: ["quantum-software/programming-quantum-computers/writing-your-first-circuit"],
  },
  question: {
    type: "numeric",
    prompt: "Using $\\sigma=\\sqrt{np(1-p)}$ with $n=10{,}000$ shots and $p=0.5$, what is the standard deviation in the '000' count for the GHZ circuit?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 1,
    incorrectFeedback: "Compute $\\sqrt{10000\\times  0.5\\times  0.5}$.",
    nearMisses: [
      { value: 2500, tolerance: 2, feedback: "2500 is the variance np(1−p). The standard deviation is its square root." },
      { value: 100, tolerance: 0.5, feedback: "100 is $\\sqrt{n}$, missing the $p(1-p)$ factor of 1/4, whose square root halves the result." },
      { value: 0.005, tolerance: 0.0002, feedback: "0.005 is the relative uncertainty $\\sigma/n$. The question asks for the standard deviation of the count itself." },
    ],
  },
  hints: [
    { text: "Work out the variance $np(1-p)$ first." },
    { text: "The standard deviation is the square root of the variance." },
  ],
  solution: {
    steps: [{ description: "$\\sigma = \\sqrt{10000\\times 0.5\\times 0.5} = \\sqrt{2500} = 50$ counts." }],
    finalAnswer: "50",
  },
  explanation: {
    correctIdea: "Doubling shots from 5000 to 10000 increases the absolute standard deviation (from ≈35.4 to 50) but shrinks it as a fraction of total shots (from ≈0.71% to 0.5%): statistical noise grows slower than shot count, the general $\\sqrt{n}$ scaling behind 'more shots = more precision.'",
    whyCorrect: "Direct application of the binomial standard deviation formula, matching the lesson's own methodology.",
    whyWrong: ["Expecting the absolute standard deviation to shrink with more shots confuses absolute noise (which grows as $\\sqrt{n}$) with relative/fractional noise (which shrinks as $1/\\sqrt{n}$)."],
  },
};
