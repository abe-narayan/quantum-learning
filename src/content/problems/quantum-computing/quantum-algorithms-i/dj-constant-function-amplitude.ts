import { StateVector } from "@/lib/quantum/state";
import { HADAMARD, applySingleQubitGate } from "@/lib/quantum/gates";
import { applyBitOracle, constantFunction } from "@/lib/quantum/oracles";
import type { NumericProblem } from "@/lib/problems/types";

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

const value = djProbabilityOfZero(constantFunction(0), 3);

export const djConstantFunctionAmplitude: NumericProblem = {
  meta: {
    slug: "dj-constant-function-amplitude",
    title: "All-Zeros Probability in Deutsch-Jozsa, n=3",
    course: "quantum-algorithms-i",
    lesson: "quantum-computing/quantum-algorithms-i/the-deutsch-jozsa-algorithm",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["deutsch-jozsa"],
    prerequisites: ["quantum-computing/quantum-algorithms-i/the-deutsch-jozsa-algorithm"],
  },
  question: {
    type: "numeric",
    prompt: "Running Deutsch-Jozsa on the constant-0 function with $n = 3$ input qubits, what is P(measuring $|000\\rangle$)?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.005,
    incorrectFeedback: "For a constant function, every term in the final interference sum carries the same sign, so nothing cancels. If you answered a half, you may be picturing a single-qubit superposition rather than the fully constructive interference happening here.",
    nearMisses: [
      { value: 0, feedback: "Zero is the balanced-function answer: there the ±1 terms cancel in pairs. A constant function makes every term agree in sign, so they add rather than cancel." },
      { value: 1 / 8, tolerance: 0.005, feedback: "1/8 is $2^{-n}$, the probability of $|000\\rangle$ in the uniform superposition, before the final Hadamards. Those make the eight branches interfere, so carry the state through them before reading off a probability." },
    ],
  },
  hints: [
    { text: "Ask what the oracle does when f is constant: it applies one overall sign to the whole superposition, the same for every input x." },
    { text: "The amplitude on the all-zeros string is the normalized sum $2^{-n}\\sum_x (-1)^{f(x)}$. With $f$ constant, every term in that sum carries the same sign." },
    { text: "Count the terms for $n = 3$, add them, multiply by $2^{-n}$, and square the magnitude of what you get." },
  ],
  solution: {
    steps: [{ description: "The amplitude on $|000\\rangle$ is $2^{-3}\\sum_x (-1)^{f(x)}$. Here $f(x) = 0$ for all eight inputs, so the sum is 8, the amplitude is 1, and $P(|000\\rangle) = 1^2 = 1$." }],
    finalAnswer: "$P = 1.0$",
  },
  explanation: {
    correctIdea: "Every constant function gives certainty of measuring the all-zero string, the defining signature Deutsch-Jozsa checks for.",
    whyCorrect: "A constant $f$ gives every branch the same phase, so the final Hadamards undo the first ones and the input register returns to $|000\\rangle$.",
    whyWrong: ["Answering 0.5 would describe neither the constant nor balanced case correctly: both give a definite (0 or 1) probability, never something in between."],
  },
};
