import { StateVector } from "@/lib/quantum/state";
import { HADAMARD, applySingleQubitGate } from "@/lib/quantum/gates";
import { applyBitOracle, balancedFunction } from "@/lib/quantum/oracles";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

function djProbabilityOfZero(f: (x: number) => 0 | 1, nInput: number): number {
  const zeros = StateVector.zero(nInput);
  const one = StateVector.basis(1, 1);
  let s = new StateVector(zeros.amplitudes.flatMap((a) => one.amplitudes.map((m) => a.mul(m))));
  for (let q = 0; q < s.numQubits; q++) s = applySingleQubitGate(s, HADAMARD, q);
  s = applyBitOracle(s, f);
  for (let q = 0; q < nInput; q++) s = applySingleQubitGate(s, HADAMARD, q);
  const probs = s.probabilities();
  let p0 = 0;
  for (let anc = 0; anc < 2; anc++) p0 += probs[anc];
  return p0;
}

const value = djProbabilityOfZero(balancedFunction(0b11), 2);
if (Math.abs(value) > 1e-9) throw new Error("djBalancedParityFunction: expected exactly 0 for a balanced function.");

export const djBalancedParityFunction: MultipleChoiceProblem = {
  meta: {
    slug: "dj-balanced-parity-function",
    title: "Deutsch-Jozsa on a Two-Bit Parity Function",
    course: "quantum-algorithms-i",
    lesson: "quantum-computing/quantum-algorithms-i/the-deutsch-jozsa-algorithm",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["deutsch-jozsa"],
    prerequisites: ["quantum-computing/quantum-algorithms-i/the-deutsch-jozsa-algorithm"],
  },
  question: {
    type: "multiple-choice",
    prompt: "For $f(x)$ = parity of both bits of a 2-bit input, what is P(measuring $|00\\rangle$) after running Deutsch-Jozsa?",
    options: [
      { id: "a", text: "0" },
      { id: "b", text: "0.25" },
      { id: "c", text: "0.5" },
      { id: "d", text: "1" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "0.25 is the 'no interference at all' guess. Deutsch-Jozsa's interference forces the answer to 0 or to 1, never an intermediate value.",
      c: "0.5 is not a possible outcome here: the balanced-or-constant promise rules out any value strictly between 0 and 1.",
      d: "$P = 1$ is the constant-function outcome, and this $f$ is balanced.",
    },
    defaultIncorrectFeedback: "For a balanced function, the ± terms in the amplitude sum cancel.",
  },
  hints: [
    { text: "Parity is a standard balanced function: two inputs give 0, two give 1." },
    { text: "The amplitude on $|00\\rangle$ is $\\tfrac{1}{4}\\sum_x (-1)^{f(x)}$." },
    { text: "Write out the four signs $(-1)^{f(x)}$ for $x = 00, 01, 10, 11$ and put them into that sum. Then square the amplitude you get." },
  ],
  solution: {
    steps: [
      { description: "For $x = 00, 01, 10, 11$ the parity is $0, 1, 1, 0$, so the signs $(-1)^{f(x)}$ are $+1, -1, -1, +1$." },
      { description: "The amplitude on $|00\\rangle$ is $\\tfrac{1}{4}(1 - 1 - 1 + 1) = 0$, hence $P = 0$." },
    ],
    finalAnswer: "$P = 0$",
  },
  explanation: {
    correctIdea: "Deutsch-Jozsa's derivation guarantees exactly 0 probability on $|0...0\\rangle$ for any balanced function, this one included.",
    whyCorrect: "A direct simulation of the circuit agrees with the general formula.",
    whyWrong: [
      { optionId: "b", text: "The no-interference guess, as if the four outcomes were equally likely. Deutsch-Jozsa's interference drives the answer to one end or the other." },
      { optionId: "c", text: "An intermediate value the promise rules out. Under constant-or-balanced, the amplitude on $|00\\rangle$ is all or nothing." },
      { optionId: "d", text: "The constant-function outcome. Parity is balanced, so the ± terms cancel rather than reinforce." },
    ],
  },
};
