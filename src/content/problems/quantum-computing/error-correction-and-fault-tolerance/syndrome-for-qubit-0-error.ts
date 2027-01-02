import { Complex } from "@/lib/quantum/complex";
import { encodeBitFlipCode, runBitFlipCorrectionCycle, applyBitFlipError } from "@/lib/quantum/errorCorrection";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const encoded = encodeBitFlipCode(new Complex(0.6), new Complex(0.8));
const corrupted = applyBitFlipError(encoded, 0);
const result = runBitFlipCorrectionCycle(corrupted, [0.1, 0.1]);

export const syndromeForQubit0Error: MultipleChoiceProblem = {
  meta: {
    slug: "syndrome-for-qubit-0-error",
    title: "Syndrome for an X Error on Qubit 0",
    course: "error-correction-and-fault-tolerance",
    lesson: "quantum-computing/error-correction-and-fault-tolerance/the-three-qubit-bit-flip-code",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["quantum-error-correction", "bit-flip-code"],
    prerequisites: ["quantum-computing/error-correction-and-fault-tolerance/the-three-qubit-bit-flip-code"],
  },
  question: {
    type: "multiple-choice",
    prompt: "For an X error on qubit 0 of the encoded state $\\alpha|000\\rangle +\\beta|111\\rangle$, what syndrome $(s_1,s_2)$ results? $s_1$ compares qubits 0 and 1, $s_2$ compares qubits 1 and 2, and a bit is 1 if the two differ. Qubits are numbered from the left, starting at 0.",
    options: [
      { id: "a", text: "(1,0)" },
      { id: "b", text: "(0,0)" },
      { id: "c", text: "(1,1)" },
      { id: "d", text: "(0,1)" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "(0,0) means no error was detected, but an X error was applied to qubit 0 here.",
      c: "(1,1) is what a flip of qubit 1, the middle one, gives, since it sits in both comparisons. Numbering starts at 0, so qubit 0 is the leftmost.",
      d: "(0,1) is what a flip of the rightmost qubit gives. Qubits are numbered from the left here, so qubit 0 is the leftmost.",
    },
    defaultIncorrectFeedback: "After the error, check whether qubits 0,1 agree $(s_1)$ and whether qubits 1,2 agree $(s_2)$.",
  },
  hints: [
    { text: "After X on qubit 0: $|000\\rangle\\to|100\\rangle$, $|111\\rangle\\to|011\\rangle$." },
    { text: "$s_1$ looks at qubits 0 and 1. In $|100\\rangle$ and in $|011\\rangle$, do they agree?" },
    { text: "Now do the same for $s_2$, on qubits 1 and 2." },
  ],
  solution: {
    steps: [
      { description: "X on qubit 0 turns the state into $\\alpha|100\\rangle +\\beta|011\\rangle$." },
      { description: "Qubits 0,1 now disagree $(s_1 = 1)$; qubits 1,2 still agree $(s_2 = 0)$, giving syndrome (1,0)." },
    ],
    finalAnswer: `(${result.syndrome[0]},${result.syndrome[1]})`,
  },
  explanation: {
    correctIdea: "Each syndrome bit says whether one pair of neighboring qubits still agrees.",
    whyCorrect: "After the error the two terms are $|100\\rangle$ and $|011\\rangle$. In both of them qubits 0 and 1 differ while qubits 1 and 2 agree, and only the first check fires.",
    whyWrong: [
      { optionId: "b", text: "Reports no error at all, but qubits 0 and 1 no longer agree." },
      { optionId: "c", text: "The signature of an error on qubit 1, which sits in both parity checks and so trips both." },
      { optionId: "d", text: "The signature of an error on qubit 2, which trips only the second check." },
    ],
  },
};
