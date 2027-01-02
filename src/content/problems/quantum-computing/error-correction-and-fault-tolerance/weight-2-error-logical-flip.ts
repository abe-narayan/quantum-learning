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
          "0.6 is the original $\\alpha$, which is what you would get if recovery had worked. A weight-2 error is outside the code's distance, and the decoder's best guess completes a logical X rather than undoing the error.",
      },
      { value: 0, feedback: "The state is still normalized after recovery: no amplitude is destroyed, it is only moved. Ask which basis state the net $X_0X_1X_2$ carries $|111\\rangle$ onto." },
    ],
  },
  hints: [
    { text: "The syndrome for $X_0X_1$ is (0,1), which the decode table reads as 'qubit 2'." },
    { text: "Applying $X_2$ to the already-corrupted state combines with $X_0X_1$ to give a net $X_0X_1X_2$." },
    { text: "$X_0X_1X_2$ swaps $|000\\rangle$↔$|111\\rangle$. So the recovered $|000\\rangle$ amplitude is whichever original amplitude sat on $|111\\rangle$; check whether that was $\\alpha$ or $\\beta$." },
  ],
  solution: {
    steps: [{ description: "The net applied error becomes $X_0X_1X_2$, swapping the roles of $\\alpha$ and $\\beta$: the $|000\\rangle$ amplitude becomes 0.8 (originally $\\beta$)." }],
    finalAnswer: "0.8",
  },
  explanation: {
    correctIdea: "For an error heavier than this code can correct, recovery does not fail gently: it completes a logical $X$.",
    whyCorrect: "The syndrome (0,1) points the decoder at qubit 2, and it applies $X_2$. Together with the error this is $X_0X_1X_2$, which swaps $|000\\rangle$ with $|111\\rangle$ and puts $\\beta = 0.8$ on $|000\\rangle$.",
    whyWrong: ["Expecting the original $\\alpha = 0.6$ here would assume the recovery either did nothing or worked correctly. Neither is what actually happens for an error on two qubits."],
  },
};
