import type { NumericProblem } from "@/lib/problems/types";

function closedFormProb(phi: number, m: number, t: number): number {
  const N = 2 ** t;
  const eps = phi - m / N;
  const num = Math.sin(Math.PI * eps * N);
  const den = Math.sin(Math.PI * eps);
  return (1 / (N * N)) * (num * num) / (den * den);
}

const phi = 1 / 5;
const t = 4;
const N = 2 ** t;
const b = Math.round(phi * N);
const value = closedFormProb(phi, b, t);

export const qpeBestEstimateProbabilityPhi15: NumericProblem = {
  meta: {
    slug: "qpe-best-estimate-probability-phi-1-5",
    title: "QPE Success Probability for φ=1/5, t=4",
    course: "advanced-algorithms-and-complexity",
    lesson: "quantum-mastery/advanced-algorithms-and-complexity/phase-estimation-precision-and-qft-depth",
    difficulty: "master",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["phase-estimation", "closed-form"],
    prerequisites: ["quantum-mastery/advanced-algorithms-and-complexity/phase-estimation-precision-and-qft-depth"],
  },
  question: {
    type: "numeric",
    prompt: "For $\\varphi = 1/5$ with $t = 4$ precision qubits $(N = 16)$, use the lesson's derived closed form for the probability of measuring the integer $m$, $P(m) = (1/N^2)\\sin^2(\\pi\\varepsilon N)/\\sin^2(\\pi\\varepsilon)$, $\\varepsilon = \\varphi -m/N$, to compute $P(b)$ where $b$ is the nearest integer to $\\varphi N$.",
    inputHint: "as a decimal between 0 and 1",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "First find $b = \\operatorname{round}(16/5) = 3$ and $\\delta = 16/5-3 = 0.2$, then plug $\\varepsilon = \\delta/N = 0.0125$ and $\\varepsilon N = \\delta = 0.2$ into the closed form.",
    nearMisses: [
      { value: 4 / Math.PI ** 2, tolerance: 0.01, feedback: "$4/\\pi^2 \\approx 0.405$ is the worst-case floor, reached at $\\delta = 0.5$. Here $\\delta = 0.2$, so the actual probability sits well above the guarantee." },
      { value: 1, feedback: "Certainty requires $\\varphi N$ to be an integer. 16/5 = 3.2 is not, so some weight leaks to neighboring outcomes. If your calculator gave 1, it was in degree mode: both sine arguments are in radians." },
    ],
  },
  hints: [
    { text: "$\\varphi N = 16/5 = 3.2$, so $b = \\operatorname{round}(3.2) = 3$, and $\\delta = \\varphi N - b = 0.2$." },
    { text: "$\\varepsilon = \\varphi  - b/N = \\delta/N = 0.2/16 = 0.0125$." },
    { text: "Compute $(1/16^2)\\cdot\\sin^2(\\pi\\cdot 0.2)/\\sin^2(\\pi\\cdot 0.0125)$." },
  ],
  solution: {
    steps: [
      { description: "$N = 16$, $\\varphi N = 3.2$, so $b = 3$ and $\\delta = 0.2$." },
      { description: "$\\varepsilon = \\delta/N = 0.0125$; $\\varepsilon N = \\delta = 0.2$." },
      { description: "$P(b) = (1/256)\\cdot\\sin^2(0.2\\pi)/\\sin^2(0.0125\\pi) \\approx (1/256)\\cdot 0.3454915/0.0015413 \\approx 0.8756$." },
    ],
    finalAnswer: `≈${value.toFixed(4)}`,
  },
  explanation: {
    correctIdea: "$\\varphi N = 3.2$ lies close to the integer 3, so the terms that add up in the amplitude for outcome 3 stay nearly in phase, and most of the probability lands there.",
    whyCorrect: "This value comfortably exceeds the worst-case $4/\\pi^2 \\approx 0.405$ guarantee, exactly as expected since $\\delta = 0.2$ is well short of the worst case $\\delta = 0.5$.",
    whyWrong: ["Using the $4/\\pi^2$ floor itself as the answer confuses the guaranteed minimum with this specific phase's actual (higher) success probability."],
  },
};
