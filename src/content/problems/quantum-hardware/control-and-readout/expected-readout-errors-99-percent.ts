import type { NumericProblem } from "@/lib/problems/types";

const shots = 1000;
const fidelity = 0.99;
const value = shots * (1 - fidelity);

export const expectedReadoutErrors99Percent: NumericProblem = {
  meta: {
    slug: "expected-readout-errors-99-percent",
    title: "Expected Readout Errors at 99% Fidelity",
    course: "control-and-readout",
    lesson: "quantum-hardware/control-and-readout/qubit-readout-techniques",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["readout"],
    prerequisites: ["quantum-hardware/control-and-readout/qubit-readout-techniques"],
  },
  question: {
    type: "numeric",
    prompt: "For 1000 shots at 99% readout fidelity, roughly how many are expected to be readout errors?",
    inputHint: "as a number",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 1,
    incorrectFeedback: "Error rate is 1 minus the fidelity, not the fidelity itself. If you got 990, you counted the correct shots; the errors are the small remainder.",
    nearMisses: [
      { value: 990, feedback: "990 is the number of shots read out correctly. The errors are the remaining share, 1 − F." },
      { value: 30, feedback: "30 errors in 1000 shots is an error rate of 3%, which belongs to a fidelity of 97%. Take the error rate from the fidelity in this question." },
    ],
  },
  hints: [
    { text: "Fidelity is the probability a readout comes out correct, so the error rate is its complement. Find that rate first." },
    { text: "Each shot has that same chance of being read wrongly, so expected errors = number of shots × error rate." },
    { text: "Write the fidelity as a decimal, subtract it from 1, and multiply the result by the number of shots." },
  ],
  solution: {
    steps: [{ description: "$1000\\times (1-0.99) = 1000\\times  0.01 = 10$." }],
    finalAnswer: "10",
  },
  explanation: {
    correctIdea: "About 10 of the 1000 shots are expected to be read wrongly, because each readout fails with probability 0.01.",
    whyCorrect: "Expected errors are shots times infidelity: 1000 × (1 − F) = 1000 × 0.01.",
    whyWrong: ["Confusing fidelity with error rate directly (answering 990, using 0.99 instead of 0.01) inverts the calculation."],
  },
};
