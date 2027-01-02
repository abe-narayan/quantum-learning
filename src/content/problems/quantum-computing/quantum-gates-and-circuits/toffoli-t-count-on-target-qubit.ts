import type { NumericProblem } from "@/lib/problems/types";
import { TOFFOLI_CIRCUIT } from "@/lib/quantum/toffoliCircuit";

// The circuit of the lesson, as the figure under the question draws it.
const isTTypeGate = (instruction: { gate: string }) => instruction.gate === "T" || instruction.gate === "P";
const tTypeGates = TOFFOLI_CIRCUIT.filter(isTTypeGate);
const totalTCount = tTypeGates.length;
const tCountOnQubit2 = tTypeGates.filter((instruction) => instruction.targets.includes(2)).length;

if (totalTCount !== 7) {
  throw new Error(`toffoli-t-count-on-target-qubit: expected total T-count 7, got ${totalTCount}.`);
}

export const toffoliTCountOnTargetQubit: NumericProblem = {
  meta: {
    slug: "toffoli-t-count-on-target-qubit",
    title: "T-Count on the Target Qubit of the Toffoli Circuit",
    course: "quantum-gates-and-circuits",
    lesson: "quantum-computing/quantum-gates-and-circuits/universal-quantum-computation",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["universal-quantum-computation", "toffoli", "t-count"],
    prerequisites: ["quantum-computing/quantum-gates-and-circuits/universal-quantum-computation"],
  },
  figure: "toffoli-circuit",
  question: {
    type: "numeric",
    prompt:
      "The worked-example Toffoli-from-Clifford+$T$ circuit uses 7 T-type gates total ($T$ or $T^\\dagger$), split across qubit 0 (the first control), qubit 1 (the second control), and qubit 2 (the target). How many of those 7 T-type gates act on qubit 2 specifically?",
    inputHint: "as an integer",
  },
  answer: {
    type: "numeric",
    value: tCountOnQubit2,
    tolerance: 0,
    incorrectFeedback:
      "Go instruction by instruction through the circuit and mark every $T$-type gate ($T$ or $T^{\\dagger}$) whose target line is the target qubit, then count the marks. A miscount usually comes from missing the $T^{\\dagger}$ gates, which count too.",
    nearMisses: [
      { value: totalTCount, feedback: "7 is the circuit's total T-count across all three qubits. The question asks only for the share landing on the target line." },
      { value: 3, feedback: "3 is the two controls' combined share. This construction is not even: the target carries more than both controls together." },
      { value: 2, feedback: "2 is what comes out if only the boxes marked plain $T$ on the bottom wire are counted, or if the middle wire is counted instead. Count every box on the bottom wire, those marked $T^{\\dagger}$ included." },
    ],
  },
  hints: [
    { text: "Follow the bottom wire, qubit 2, through the circuit, which is the worked example in the lesson Universal Quantum Computation. Mark each box labelled $T$ or $T^\\dagger$." },
    { text: "Keep a tally for the other two wires as well. As a check on your marking, the three tallies must add to 7." },
    { text: "A box marked $T^\\dagger$ counts just like a $T$ box. A box on another wire does not count, and a CNOT is not a $T$-type gate." },
  ],
  solution: {
    steps: [
      { description: "The 7 T-type gates, in circuit order, target qubits: 2, 2, 2, 1, 2, 0, 1 (reading off the $T^{\\dagger}$ and $T$ boxes in the diagram)." },
      { description: "Grouping by qubit: qubit 0 gets 1 T-type gate, qubit 1 gets 2, and qubit 2 gets the remaining 4." },
      { description: `So qubit 2 receives ${tCountOnQubit2} of the 7 T-type gates.` },
    ],
    finalAnswer: String(tCountOnQubit2),
  },
  explanation: {
    correctIdea:
      "Apart from the two $H$ gates this circuit is a CCZ, which treats all three qubits alike. Call the control bits $a$ and $b$, and qubit 2's bit between the two $H$ gates $c$. The seven $T$ and $T^\\dagger$ phases sit on $a$, $b$, $c$, $a\\oplus b$, $a\\oplus c$, $b\\oplus c$ and $a\\oplus b\\oplus c$. This layout computes the four that involve $c$ on qubit 2, so qubit 2 gets four. Another layout could share them out differently.",
    whyCorrect: `Counting the boxes gives 1 $T$-type gate on qubit 0, 2 on qubit 1 and ${tCountOnQubit2} on qubit 2, which makes the total of 7.`,
    whyWrong: [
      "Assuming the 7 T-type gates split evenly across the 3 qubits (about 2.3 each) ignores that this specific construction concentrates T-gates on the target qubit, not the controls.",
    ],
  },
};
