import { T_GATE, PAULI_Z } from "@/lib/quantum/gates";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const t2 = T_GATE.mul(T_GATE);
const t4 = t2.mul(t2);
if (!t4.equals(PAULI_Z, 1e-9)) {
  throw new Error("t-fourth-power-equals-z: expected T^4 to equal Z exactly.");
}

export const tFourthPowerEqualsZ: MultipleChoiceProblem = {
  meta: {
    slug: "t-fourth-power-equals-z",
    title: "Is T·T·T·T a Valid Decomposition of Z?",
    course: "quantum-gates-and-circuits",
    lesson: "quantum-computing/quantum-gates-and-circuits/universal-quantum-computation",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["universal-quantum-computation", "clifford-group", "t-gate"],
    prerequisites: ["quantum-computing/quantum-gates-and-circuits/universal-quantum-computation"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "Recall $T=\\text{diag}(1,e^{i\\pi/4})$. Is the four-gate sequence $T\\cdot T\\cdot T\\cdot T$ (applying $T$ four times) a valid decomposition of the Pauli $Z$ gate?",
    options: [
      { id: "a", text: "Yes; $T^4=Z$ exactly, not merely up to global phase" },
      { id: "b", text: "Yes, but only up to an unavoidable global phase factor" },
      { id: "c", text: "No; four applications of $T$ give $S$, not $Z$" },
      { id: "d", text: "No; $T$ has infinite order, so no finite power of $T$ equals any Pauli gate" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "A leftover global phase is what the rotation $R_z(\\pi/4)=\\text{diag}(e^{-i\\pi/8},e^{i\\pi/8})$ would give: its fourth power is $-iZ$. The $T$ here is $\\text{diag}(1,e^{i\\pi/4})$, so raise its own two entries to the fourth power and compare them with $Z=\\text{diag}(1,-1)$.",
      c: "$S=\\text{diag}(1,i)$ is what two applications of $T$ give, since $(e^{i\\pi/4})^2=i$. Four applications are two of those in a row.",
      d: "$T$ is diagonal with a rational-multiple-of-$\\pi$ phase ($\\pi/4$), so it has finite order: $T^8=I$ exactly (checked directly: $\\text{diag}(1,e^{i\\pi/4})^8=\\text{diag}(1,e^{i2\\pi})=\\text{diag}(1,1)=I$).",
    },
    defaultIncorrectFeedback:
      "Use $T=\\text{diag}(1,e^{i\\pi/4})$ directly: raising the phase entry to the 4th power gives $e^{i\\pi}=-1$, which is exactly Z's second diagonal entry.",
  },
  hints: [
    { text: "$T$ is diagonal: $T=\\text{diag}(1,e^{i\\pi/4})$, so $T^k=\\text{diag}(1,e^{ik\\pi/4})$ for any power $k$." },
    { text: "At $k=4$: the phase entry becomes $e^{i4\\pi/4}=e^{i\\pi}=-1$." },
    { text: "Compare $\\text{diag}(1,-1)$ entry by entry against the Z matrix, and note whether any global-phase allowance is needed to make them agree." },
  ],
  solution: {
    steps: [
      { description: "$T$ is diagonal, $T=\\text{diag}(1,e^{i\\pi/4})$, so $T^k=\\text{diag}(1,e^{ik\\pi/4})$." },
      { description: "At $k=4$: $e^{i4\\pi/4}=e^{i\\pi}=-1$, so $T^4=\\text{diag}(1,-1)$.", latex: "T^4 = \\text{diag}(1,-1) = Z" },
      { description: "This matches the lesson's own $T^2=S$, $S^2=Z$ chain: $T^4=(T^2)^2=S^2=Z$, and the two matrices are equal entry for entry, not merely up to phase." },
    ],
    finalAnswer: "Yes: $T^4=\\text{diag}(1,-1)=Z$, matching entry for entry with no phase tolerance needed.",
  },
  explanation: {
    correctIdea: "T's phase angle, $\\pi/4$, is a rational multiple of $\\pi$, so finite integer powers of $T$ land on other named gates: $T^2=S$, $T^4=Z$, $T^8=I$.",
    whyCorrect: "Powers of a diagonal unitary just raise each phase entry to that power, and $e^{i\\pi/4}$ to the fourth is $e^{i\\pi}=-1$, which is Z's second diagonal entry.",
    whyWrong: [
      { optionId: "b", text: "Adds a phase tolerance nothing needs. The two matrices agree entry for entry." },
      { optionId: "c", text: "Stops at $T^2=S$. Two more applications carry $S$ to $S^2=Z$." },
      { optionId: "d", text: "Reads T's angle as irrational. $\\pi/4$ is a rational multiple of $\\pi$, so T has order 8." },
    ],
  },
};
