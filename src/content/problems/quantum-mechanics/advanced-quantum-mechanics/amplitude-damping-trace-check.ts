import { amplitudeDampingChannel } from "@/lib/quantum/openSystems";
import type { NumericProblem } from "@/lib/problems/types";

const gamma = 0.4;
const [K0, K1] = amplitudeDampingChannel(gamma);
const sum = K0.dagger().mul(K0).add(K1.dagger().mul(K1));
const value = sum.get(1, 1).re;

export const amplitudeDampingTraceCheck: NumericProblem = {
  meta: {
    slug: "amplitude-damping-trace-check",
    title: "Checking Trace Preservation for γ = 0.4",
    course: "advanced-quantum-mechanics",
    lesson: "quantum-mechanics/advanced-quantum-mechanics/open-quantum-systems-and-kraus-operators",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["open-systems", "kraus-operators"],
    prerequisites: ["quantum-mechanics/advanced-quantum-mechanics/open-quantum-systems-and-kraus-operators"],
  },
  question: {
    type: "numeric",
    prompt: "For the amplitude damping channel with $\\gamma = 0.4$ and Kraus operators $K_{0}$ (no decay) and $K_{1}$ (decay), the bottom-right entry of $K_{0}^{\\dagger} K_{0}$ is $1-\\gamma$ and that of $K_{1}^{\\dagger} K_{1}$ is $\\gamma$. What is their sum?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.001,
    nearMisses: [
      { value: 0.4, tolerance: 0.005, feedback: "0.4 is $\\gamma$ on its own, the second term only. The completeness condition sums the contributions of both Kraus operators." },
      { value: 0.6, tolerance: 0.005, feedback: "0.6 is $1-\\gamma$ on its own, the first term only. The second Kraus operator still contributes to the same entry." },
      { value: 0.2, tolerance: 0.005, feedback: "0.2 is the difference of the two entries. Completeness is a sum over Kraus operators, so the second entry is added to the first, not subtracted." },
    ],
    incorrectFeedback: "If your sum depends on $\\gamma$, revisit the algebra: the $\\gamma$ pieces cancel when the two entries are added. That cancellation is the trace-preservation property itself, and it holds for every $\\gamma$.",
  },
  hints: [
    { text: "Before plugging in $\\gamma$, look at the two entries you are adding as algebra. Trace preservation constrains what their sum can be, for any value of $\\gamma$." },
    { text: "The two entries are one-minus-$\\gamma$ and $\\gamma$ itself. Add them and watch the $\\gamma$ terms cancel." },
    { text: "After the cancellation nothing $\\gamma$-dependent survives. Evaluate what remains; plugging $\\gamma = 0.4$ into each piece first gives the same total." },
  ],
  solution: {
    steps: [{ description: "(1-0.4)+0.4 = 0.6+0.4 = 1.0, confirming the bottom-right entry of the trace-preservation identity." }],
    finalAnswer: "1.0",
  },
  explanation: {
    correctIdea: "Decay lowers this entry of $K_{0}^{\\dagger} K_{0}$ by $\\gamma$, and $K_{1}^{\\dagger} K_{1}$ puts exactly that amount back, so no probability is lost.",
    whyCorrect: "$(1-\\gamma)+\\gamma = 1$ algebraically for any $\\gamma$, confirmed here for $\\gamma = 0.4$ specifically.",
    whyWrong: ["A result other than 1.0 would indicate the channel is not trace-preserving at this entry, contradicting the lesson's worked example."],
  },
};
