import { Complex } from "@/lib/quantum/complex";
import { PAULI_X, PAULI_Z } from "@/lib/quantum/gates";
import type { NumericProblem } from "@/lib/problems/types";

const XZ = PAULI_X.mul(PAULI_Z);
const iXZ_01 = XZ.get(0, 1).mul(new Complex(0, 1));
const value = iXZ_01.im;

export const yEqualsIxzVerification: NumericProblem = {
  meta: {
    slug: "y-equals-ixz-verification",
    title: "Verifying Y=iXZ's (0,1) Entry",
    course: "error-correction-and-fault-tolerance",
    lesson: "quantum-computing/error-correction-and-fault-tolerance/why-quantum-errors-are-different",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["pauli-operators"],
    prerequisites: ["quantum-computing/error-correction-and-fault-tolerance/why-quantum-errors-are-different"],
  },
  question: {
    type: "numeric",
    prompt: "Multiply the Pauli matrices X and Z, then multiply the result by i. What is the imaginary part of the (0,1) entry (row 0, column 1) of iXZ? Compare it with the (0,1) entry of the Pauli matrix Y.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "Compute XZ's (0,1) entry first, then multiply by i. A positive answer means Z's minus sign went missing; an answer of zero means the factor of i was dropped or the wrong entry was read.",
    nearMisses: [
      { value: 1, feedback: "The sign is off. Either the minus sign in $Z$ was lost, or the product was taken as $ZX$, whose $(0,1)$ entry has the opposite sign from that of $XZ$. Take row 0 of $X$ against column 1 of $Z$ and carry the sign through." },
      { value: 0, feedback: "A zero imaginary part would mean the entry is real. Multiplying the real number $(XZ)_{01}$ by i makes it purely imaginary; read off its coefficient." },
    ],
  },
  hints: [
    { text: "XZ's (0,1) entry is X's row 0 dotted with Z's column 1." },
    { text: "Write out X's top row and Z's rightmost column: each has a single nonzero entry, and Z's carries a minus sign." },
    { text: "Sum the products of the dot product, then multiply the result by i. The question asks for the imaginary part of what you get." },
  ],
  solution: {
    steps: [
      { description: "$(XZ)_{01} = 0(0)+1(-1) = -1$." },
      { description: "$(iXZ)_{01} = i(-1) = -i$." },
    ],
    finalAnswer: "-1 (imaginary part of -i)",
  },
  explanation: {
    correctIdea: "Y's standard (0,1) entry is exactly -i, matching iXZ's computed value.",
    whyCorrect: "$Y = iXZ$ says that a $Y$ error is a phase flip followed by a bit flip on the same qubit, up to an overall factor of $i$ that no measurement can detect.",
    whyWrong: ["Computing $XZ$ correctly but forgetting the i factor would leave the real entry -1, whose imaginary part is 0 instead of the correct -1."],
  },
};
