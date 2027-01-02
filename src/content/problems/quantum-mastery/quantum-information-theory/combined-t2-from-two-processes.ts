import type { NumericProblem } from "@/lib/problems/types";

export const combinedT2FromTwoProcesses: NumericProblem = {
  meta: {
    slug: "combined-t2-from-two-processes",
    title: "Combined T₂ from Amplitude Damping and Pure Dephasing",
    course: "quantum-information-theory",
    lesson: "quantum-mastery/quantum-information-theory/the-lindblad-master-equation",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["lindblad", "t1-t2"],
    prerequisites: ["quantum-mastery/quantum-information-theory/the-lindblad-master-equation"],
  },
  question: {
    type: "numeric",
    prompt:
      "A qubit has $T_1 = 5$ microseconds (amplitude damping) and a pure-dephasing time constant $T_{2,\\text{pure}}=8$ microseconds, and the two processes are independent Markovian (Lindblad) processes. Using $1/T_2 = 1/(2T_1) + 1/T_{2,\\text{pure}}$ (rates add because the generator is a sum of one dissipator per process), compute the combined $T_2$ in microseconds.",
    inputHint: "microseconds, to 2 decimal places",
  },
  answer: {
    type: "numeric",
    value: 4.44,
    tolerance: 0.02,
    incorrectFeedback: "Compute $1/(2\\cdot 5) + 1/8$ first, then take the reciprocal of the sum.",
    nearMisses: [
      { value: 1 / (1 / 5 + 1 / 8), tolerance: 0.02, feedback: "That drops the factor of 2 on the $T_1$ term. Amplitude damping contributes only half its rate to dephasing, which is why the bound is $T_2 \\le 2T_1$." },
      { value: 13, tolerance: 0.05, feedback: "13 adds the two time constants. Rates add, not times, so add the reciprocals and invert at the end." },
      { value: 10, tolerance: 0.05, feedback: "10 μs is $2T_1$, the upper bound $T_2$ could reach with no pure dephasing at all. Here there is pure dephasing, so $T_2$ falls below it." },
    ],
  },
  hints: [
    { text: "Add rates, not times, then invert; the result must come out below $2T_1 = 10$ microseconds." },
  ],
  solution: {
    steps: [
      { description: "$1/(2T_1) = 1/10 = 0.1\\ \\mu s^{-1}$" },
      { description: "$1/T_{2,\\text{pure}} = 1/8 = 0.125\\ \\mu s^{-1}$" },
      { description: "$1/T_2 = 0.1+0.125=0.225\\ \\mu s^{-1} \\Rightarrow T_2 = 1/0.225 \\approx 4.44\\ \\mu s$" },
    ],
    finalAnswer: "$T_2 \\approx 4.44$ microseconds, correctly below the $2T_1=10$ microsecond bound.",
  },
  explanation: {
    correctIdea: "Amplitude damping and pure dephasing contribute additively to a coherence's total decay rate, not to $T_2$ directly. Rates add, not time constants.",
    whyCorrect: "Rates add because the generator is a sum of one dissipator per process, so two independent processes contribute their $1/T_2$ terms separately rather than interfering. The combined figure stays inside the $T_2 \\leq 2T_1 = 10$ microsecond ceiling, as any physical answer must.",
    whyWrong: ["Averaging $T_1$ and $T_{2,\\text{pure}}$, instead of adding the rates $1/(2T_1)$ and $1/T_{2,\\text{pure}}$, gives a different and wrong number."],
  },
};
