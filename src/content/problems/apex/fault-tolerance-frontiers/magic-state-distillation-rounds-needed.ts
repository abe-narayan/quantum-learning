import type { NumericProblem } from "@/lib/problems/types";

const epsilon0 = 0.01;
const outputErrorRate = (epsilonIn: number) => 35 * epsilonIn ** 3;
const epsilon1 = outputErrorRate(epsilon0);
const epsilon2 = outputErrorRate(epsilon1);
const targetErrorRate = 1e-10;
const roundsNeeded = epsilon1 < targetErrorRate ? 1 : epsilon2 < targetErrorRate ? 2 : 3;

export const magicStateDistillationRoundsNeeded: NumericProblem = {
  meta: {
    slug: "magic-state-distillation-rounds-needed",
    title: "How Many 15-to-1 Distillation Rounds Reach a 10⁻¹⁰ Target?",
    course: "fault-tolerance-frontiers",
    lesson: "apex/fault-tolerance-frontiers/magic-states-and-distillation",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["magic-state-distillation", "resource-estimation", "cubic-suppression"],
    prerequisites: ["apex/fault-tolerance-frontiers/magic-states-and-distillation"],
  },
  question: {
    type: "numeric",
    prompt:
      "A magic-state factory starts from a raw magic-state error rate of $\\epsilon_0 = 0.01$ and applies successive rounds of 15-to-1 distillation, each round taking an input error rate $\\epsilon$ to an output error rate of $35\\epsilon^3$ (feeding one round's output into the next round as its input). The factory needs its output error rate below $10^{-10}$ before injecting a magic state into the computation. What is the smallest number of distillation rounds that achieves this?",
    inputHint: "as a whole number of rounds",
  },
  answer: {
    type: "numeric",
    value: roundsNeeded,
    tolerance: 0,
    incorrectFeedback:
      "Apply $\\epsilon_{\\text{out}} = 35\\,\\epsilon_{\\text{in}}^3$ once to get $\\epsilon_1$, check it against $10^{-10}$, and if it's not yet below target, apply the same formula again to $\\epsilon_1$ to get $\\epsilon_2$.",
    nearMisses: [
      {
        value: 1,
        feedback:
          "One round gives $\\epsilon_1 = 35\\times 10^{-6} \\approx 3.5\\times 10^{-5}$, five orders of magnitude above the $10^{-10}$ target. The 35 prefactor also works against you at the first round.",
      },
      {
        value: 3,
        feedback:
          "Three rounds do get below the target, but the question asks for the smallest number. Compare the output of each earlier round with $10^{-10}$ before adding another: cubing a small number shrinks it very fast.",
      },
    ],
  },
  hints: [
    { text: "Compute $\\epsilon_1 = 35\\times (0.01)^3$ first, and compare it to $10^{-10}$." },
    { text: "$\\epsilon_1 \\approx 3.5\\times 10^{-5}$, still far above $10^{-10}$, so one round is not enough." },
    { text: "Feed $\\epsilon_1$ back into the same formula to get $\\epsilon_2 = 35\\times \\epsilon_1^3$, and compare that to $10^{-10}$." },
  ],
  solution: {
    steps: [
      { description: "Round 1: $\\epsilon_1 = 35 \\times (0.01)^3 = 35\\times10^{-6} = 3.5\\times10^{-5}$, still far above $10^{-10}$." },
      { description: "Round 2: $\\epsilon_2 = 35 \\times (3.5\\times10^{-5})^3 \\approx 1.50\\times10^{-12}$, which is below $10^{-10}$." },
      { description: "So 2 rounds suffice; 1 round does not." },
    ],
    finalAnswer: "2 rounds",
  },
  explanation: {
    correctIdea: "Each round applies the same cubic-suppression formula to the previous round's output, so the exponent on the original $\\epsilon_0$ roughly triples each round, a double-exponential collapse.",
    whyCorrect: "$35\\times 10^{-6} \\approx 3.5\\times 10^{-5}$ (round 1) is still 5 orders of magnitude above the $10^{-10}$ target; feeding that back in gives ≈$1.5\\times 10^{-12}$ (round 2), which clears the target.",
    whyWrong: ["Answering 1 round mistakes $\\epsilon_1 \\approx 3.5\\times 10^{-5}$ for something below $10^{-10}$, when it is five orders of magnitude larger.", "Answering 3 or more overshoots. Round 2's output already clears the target with room to spare."],
  },
};
