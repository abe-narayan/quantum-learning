import type { NumericProblem } from "@/lib/problems/types";

const coherenceTime = 500e-6; // 500 microseconds
const gateTime = 50e-9; // 50 nanoseconds
const value = coherenceTime / gateTime;

export const hypotheticalDeviceGateBudget: NumericProblem = {
  meta: {
    slug: "hypothetical-device-gate-budget",
    title: "Gate Budget for a 500 μs Coherence, 50 ns Gate Device",
    course: "physical-qubit-platforms",
    lesson: "quantum-hardware/physical-qubit-platforms/capstone-comparing-qubit-platforms",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["capstone"],
    prerequisites: ["quantum-hardware/physical-qubit-platforms/capstone-comparing-qubit-platforms"],
  },
  question: {
    type: "numeric",
    prompt: "A hypothetical improved superconducting device reaches a 500-microsecond coherence time with 50-nanosecond gates. What is its gate budget (coherence time ÷ gate time)?",
    inputHint: "as a number",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 100,
    incorrectFeedback: "Convert both to the same units (e.g. nanoseconds) and divide.",
    nearMisses: [
      { value: 10, tolerance: 0.5, feedback: "10 is the ratio of the two bare numbers, 500 and 50, with the unit prefixes ignored. Microseconds and nanoseconds differ by a factor of a thousand." },
      { value: 1000, tolerance: 10, feedback: "1,000 is off by a factor of ten in the unit conversion: 500 μs is 500,000 ns, not 50,000." },
    ],
  },
  hints: [
    { text: "The two times are quoted in different units, so convert before dividing. Nanoseconds are the convenient common unit here." },
    { text: "500 μs = 500,000 ns; the gate time is already in nanoseconds." },
    { text: "Divide the coherence time by the gate time. The units cancel, leaving a plain count of gates." },
  ],
  solution: {
    steps: [{ description: "500,000 ns / 50 ns = 10,000." }],
    finalAnswer: "10,000",
  },
  explanation: {
    correctIdea: "A trapped-ion device with 1 s coherence and 100 μs gates has a budget of 10,000, which is the benchmark for this comparison.",
    whyCorrect: "Dividing a coherence time by a gate time leaves a pure number, which is the count of gate-length intervals that fit inside the coherence window. The units are themselves the check that the division was set up the right way round. At 10,000 this device draws level with the trapped-ion benchmark, with gates 2,000 times faster and a coherence time 2,000 times shorter. It still does not win on every axis, since its connectivity is fixed when the chip is made.",
    whyWrong: ["Forgetting to convert microseconds to nanoseconds, or dividing the bare numbers 500 and 50, gives an answer off by a factor of a thousand or more."],
  },
};
