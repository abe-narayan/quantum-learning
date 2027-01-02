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
    prompt: "An oracle $U_f$ maps $|x\\rangle|y\\rangle$ to $|x\\rangle|y \\oplus f(x)\\rangle$, where $\\oplus$ is addition mod 2, and $f(0) = 1$. Apply it once to $|0\\rangle|-\\rangle$, the input qubit in $|0\\rangle$ and the output qubit in $|-\\rangle$. What sign multiplies $|0\\rangle|-\\rangle$ in the result?",
    inputHint: "as +1 or -1",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "The answer is a sign, $+1$ or $-1$. The oracle flips the output qubit when $f(x) = 1$, so work out what a flip does to $|-\\rangle = (|0\\rangle - |1\\rangle)/\\sqrt{2}$.",
    nearMisses: [{ value: 1, feedback: "+1 is what you get when the output qubit is left alone, the case $f(x) = 0$. Here $f(0) = 1$, so the oracle flips it: apply that flip to $|-\\rangle$ and compare." }],
  },
  hints: [
    { text: "The input is $x = 0$, so first ask what $U_f$ does to the output qubit when $f(0) = 1$." },
    { text: "It applies $X$ to the output qubit. Write $|-\\rangle$ as $(|0\\rangle - |1\\rangle)/\\sqrt{2}$ and swap $|0\\rangle$ with $|1\\rangle$." },
    { text: "Compare the result with the $|-\\rangle$ you started with. The two differ by an overall factor, and that factor is the sign asked for." },
  ],
  solution: {
    steps: [{ description: "Since $f(0) = 1$, $U_f$ applies $X$ to the output qubit: $X|-\\rangle = (|1\\rangle - |0\\rangle)/\\sqrt{2} = -|-\\rangle$. So $U_f|0\\rangle|-\\rangle = -|0\\rangle|-\\rangle$, which is $(-1)^{f(0)}$ times the input." }],
    finalAnswer: "−1",
  },
  explanation: {
    correctIdea: "The kickback formula's exponent is $f(x)$ itself, so $f(x) = 1$ gives a minus sign directly.",
    whyCorrect: "Because $f(0)=1$, the oracle applies $X$ to the output qubit. $X|-\\rangle = -|-\\rangle$, and that minus sign multiplies the whole state.",
    whyWrong: ["Answering +1 would be right for $f(0) = 0$. Check which case the question sets."],
  },
};
