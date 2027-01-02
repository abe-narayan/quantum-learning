import { Complex } from "@/lib/quantum/complex";
import { encodeBitFlipCode, runBitFlipCorrectionCycle, applyBitFlipError } from "@/lib/quantum/errorCorrection";
import type { NumericProblem } from "@/lib/problems/types";

const alpha = new Complex(0.6);
const beta = new Complex(0.8);
const encoded = encodeBitFlipCode(alpha, beta);
let corrupted = applyBitFlipError(encoded, 0);
corrupted = applyBitFlipError(corrupted, 1);
const result = runBitFlipCorrectionCycle(corrupted, [0.1, 0.1]);
const value = result.corrected.amplitudes[0].re;

export const weight2ErrorLogicalFlip: NumericProblem = {
  meta: {
    slug: "weight-2-error-logical-flip",
    title: "The Recovered Amplitude After a Weight-2 Error",
    course: "error-correction-and-fault-tolerance",
    lesson: "quantum-computing/error-correction-and-fault-tolerance/syndrome-measurement-and-the-recovery-map",
    difficulty: "advanced",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["quantum-error-correction", "code-distance"],
    prerequisites: ["quantum-computing/error-correction-and-fault-tolerance/syndrome-measurement-and-the-recovery-map"],
  },
  question: {
    type: "numeric",
    prompt: "In the three-qubit bit-flip code, encode $\\alpha = 0.6$, $\\beta = 0.8$ as $\\alpha|000\\rangle +\\beta|111\\rangle$. Apply X errors to both qubit 0 and qubit 1 (a weight-2 error). Run the full recovery cycle. What is the resulting $|000\\rangle$ amplitude?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "Careful: this error is beyond what the code can correct, so recovery does not restore the original state. Trace what the decode table does with the (0,1) syndrome and work out the net operator actually applied, then read off the amplitude.",
    nearMisses: [
      {
        value: 0.6,
        feedback:
          "0.6 is the original $\\alpha$, which is what you would get if recovery had worked. Two bit flips are more than this code can correct, and the decoder's best guess completes a logical X rather than undoing the error.",
      },
      { value: 0, feedback: "0 is what you get by stopping right after the error: $X_0X_1$ leaves the state on $|110\\rangle$ and $|001\\rangle$, with nothing on $|000\\rangle$. Recovery still has to act: read the syndrome and apply the correction it calls for." },
    ],
  },
  hints: [
    { text: "Work out which of the two parity checks, $Z_0Z_1$ and $Z_1Z_2$, notices the two flips. The decoder sees only that syndrome." },
    { text: "The syndrome for $X_0X_1$ is (0,1), which the decode table reads as 'qubit 2', so the decoder applies $X_2$ on top of the error." },
    { text: "The error and the correction together are $X_0X_1X_2$, which flips all three qubits. Apply it to $\\alpha|000\\rangle +\\beta|111\\rangle$ and read what now sits on $|000\\rangle$." },
  ],
  solution: {
    steps: [
      { description: "$X_0X_1$ leaves the parity checked by $Z_0Z_1$ unchanged and flips the one checked by $Z_1Z_2$. The syndrome is (0,1), which the decoder reads as a flip of qubit 2, so it applies $X_2$." },
      { description: "The net applied operator is $X_0X_1X_2$, swapping the roles of $\\alpha$ and $\\beta$: the $|000\\rangle$ amplitude becomes 0.8 (originally $\\beta$)." },
    ],
    finalAnswer: "0.8",
  },
  explanation: {
    correctIdea: "For an error heavier than this code can correct, recovery does not fail gently: it completes a logical $X$.",
    whyCorrect: "The syndrome (0,1) points the decoder at qubit 2, and it applies $X_2$. Together with the error this is $X_0X_1X_2$, which swaps $|000\\rangle$ with $|111\\rangle$ and puts $\\beta = 0.8$ on $|000\\rangle$.",
    whyWrong: ["Expecting the original $\\alpha = 0.6$ here would assume the recovery either did nothing or worked correctly. Neither is what actually happens for an error on two qubits."],
  },
};
