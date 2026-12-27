import type { NumericProblem } from "@/lib/problems/types";

const coherenceTime = 2; // seconds
const gateTime = 200e-6; // 200 microseconds
const value = coherenceTime / gateTime;

export const ionGateBudgetComputation: NumericProblem = {
  meta: {
    slug: "ion-gate-budget-computation",
    title: "Gate Budget for a 2 s Coherence, 200 μs Gate Device",
    course: "physical-qubit-platforms",
    lesson: "quantum-hardware/physical-qubit-platforms/trapped-ions",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["trapped-ions"],
    prerequisites: ["quantum-hardware/physical-qubit-platforms/trapped-ions"],
  },
  question: {
    type: "numeric",
    prompt: "A trapped-ion device has a 2-second coherence time and a 200-microsecond gate time. Counting gates as coherence time divided by gate time, how many gates fit within the coherence time?",
    inputHint: "as a number (can be large)",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 100,
    incorrectFeedback: "Divide 2 seconds by 200 microseconds ($200\\times 10^{-6}$ seconds).",
    nearMisses: [
      { value: 0.01, tolerance: 0.0001, feedback: "0.01 divides the bare numbers 2 and 200 with the units ignored. Seconds and microseconds differ by a factor of a million." },
      { value: 1000, tolerance: 10, feedback: "1,000 is off by a factor of ten in the unit conversion: 2 s is 2,000,000 μs, not 200,000." },
    ],
  },
  hints: [
    { text: "The two times are quoted in different units, so convert before dividing. Microseconds work well here." },
    { text: "2 s = 2,000,000 μs; the gate time is already in microseconds." },
    { text: "Divide the coherence time by the gate time. The answer should come out far larger than a superconducting device's budget, which is the platform contrast in play." },
  ],
  solution: {
    steps: [{ description: "2 s / 200 μs = 2×10⁶ μs / 200 μs = 10⁴ = 10,000 gates." }],
    finalAnswer: "10,000 $(10^{4})$ gates",
  },
  explanation: {
    correctIdea: "Dividing coherence time by gate time gives the gate budget for any platform, not just one set of numbers.",
    whyCorrect: "Coherence time over gate time counts how many gates fit before coherence is gone. Trapped ions' long coherence buys a large budget in spite of their slow gates, which is why platforms are compared on the ratio rather than on either duration.",
    whyWrong: ["Forgetting to convert units consistently (mixing seconds and microseconds without conversion) would give an answer off by a large, incorrect factor."],
  },
};
