import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";
import { applyBitOracle } from "@/lib/quantum/oracles";
import type { NumericProblem } from "@/lib/problems/types";

const s = Math.SQRT1_2;
const xState = StateVector.basis(1, 0); // |x=0>
const minus = new StateVector([new Complex(s), new Complex(-s)]);
const full = new StateVector(xState.amplitudes.flatMap((a) => minus.amplitudes.map((m) => a.mul(m))));
const f = (x: number) => (x === 0 ? 1 : 0) as 0 | 1;
const result = applyBitOracle(full, f);
// overlap with |x=0>|-> to extract the sign
const overlap = result.amplitudes[0].mul(minus.amplitudes[0].conjugate()).add(result.amplitudes[1].mul(minus.amplitudes[1].conjugate()));
const value = overlap.re;

export const phaseKickbackSignForF0: NumericProblem = {
  meta: {
    slug: "phase-kickback-sign-for-f0",
    title: "Sign Picked Up by |0⟩|−⟩ When f(0)=1",
    course: "quantum-algorithms-i",
    lesson: "quantum-computing/quantum-algorithms-i/phase-kickback",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["phase-kickback"],
    prerequisites: ["quantum-computing/quantum-algorithms-i/phase-kickback"],
  },
  question: {
    type: "numeric",
    prompt: "An oracle $U_f$ has $f(0) = 1$. Apply it once to $|0\\rangle|-\\rangle$, the input qubit in $|0\\rangle$ and the output qubit in $|-\\rangle$. What sign multiplies $|0\\rangle|-\\rangle$ in the result?",
    inputHint: "as +1 or -1",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "$(-1)^{f(0)}$ with $f(0) = 1$ gives $(-1)^1$.",
    nearMisses: [{ value: 1, feedback: "+1 is the $f(x) = 0$ case. The exponent in $(-1)^{f(x)}$ is $f(x)$ itself, and here $f(0) = 1$, so the exponent is odd." }],
  },
  hints: [
    { text: "The formula is $(-1)^{f(x)}$." },
    { text: "Here $f(0) = 1$, so the exponent is 1." },
    { text: "Raise −1 to that exponent: an odd exponent leaves the sign flipped, an even one cancels it out." },
  ],
  solution: {
    steps: [{ description: "$(-1)^{f(0)} = (-1)^1 = -1$." }],
    finalAnswer: "−1",
  },
  explanation: {
    correctIdea: "The kickback formula's exponent is $f(x)$ itself, so $f(x) = 1$ gives a minus sign directly.",
    whyCorrect: "Because $f(0)=1$, the oracle applies $X$ to the output qubit. $X|-\\rangle = -|-\\rangle$, and that minus sign multiplies the whole state.",
    whyWrong: ["Answering +1 would be right for $f(0) = 0$. Check which case the question sets."],
  },
};
