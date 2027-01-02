import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";
import { stateToBlochVector } from "@/lib/quantum/bloch";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const psi1 = new StateVector([new Complex(0.6), new Complex(0.8)]);
const psi4 = new StateVector([new Complex(0, 0.6), new Complex(0, 0.8)]);

const bloch1 = stateToBlochVector(psi1);
const bloch4 = stateToBlochVector(psi4);
const sameBlochPoint =
  Math.abs(bloch1.x - bloch4.x) < 1e-9 && Math.abs(bloch1.y - bloch4.y) < 1e-9 && Math.abs(bloch1.z - bloch4.z) < 1e-9;

export const classifyIScaledPair: MultipleChoiceProblem = {
  meta: {
    slug: "classify-i-scaled-pair",
    title: "Classifying an i-Scaled State Pair",
    course: "qubits-and-quantum-states",
    lesson: "quantum-computing/qubits-and-quantum-states/global-and-relative-phase",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["global-phase", "relative-phase"],
    prerequisites: ["quantum-computing/qubits-and-quantum-states/global-and-relative-phase"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "$|\\psi_1\\rangle = 0.6|0\\rangle+0.8|1\\rangle$ and $|\\psi_2\\rangle = 0.6i|0\\rangle+0.8i|1\\rangle$. Do these differ by a global phase, a relative phase, or neither?",
    options: [
      { id: "a", text: "Global phase" },
      { id: "b", text: "Relative phase" },
      { id: "c", text: "Neither; they are physically different states with no simple phase relationship" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "An $i$ appearing does not by itself make the phase relative. A relative phase changes the ratio between the two coefficients of a state, so compare $0.8/0.6$ with $0.8i/0.6i$.",
      c: "The two states are related. Divide each coefficient of $|\\psi_2\\rangle$ by the matching one of $|\\psi_1\\rangle$ and compare the results; any number of modulus 1, real or not, counts as a phase factor.",
    },
    defaultIncorrectFeedback: "Check whether both coefficients were multiplied by the same factor, or only one of them.",
  },
  hints: [
    { text: "Compare the two states term by term: what multiplies each coefficient of $|\\psi_1\\rangle$ to give the matching coefficient of $|\\psi_2\\rangle$?" },
    { text: "Do both divisions, $0.6i/0.6$ and $0.8i/0.8$, and see whether the two factors agree." },
    { text: "A global phase is one factor of modulus 1 shared by every coefficient. A relative phase is a factor that differs from one coefficient to another." },
  ],
  solution: {
    steps: [
      { description: "Compare coefficients: $\\frac{0.6i}{0.6}=i$ and $\\frac{0.8i}{0.8}=i$, the same ratio for both." },
      { description: "So $|\\psi_2\\rangle = i|\\psi_1\\rangle = e^{i\\pi/2}|\\psi_1\\rangle$: every amplitude scaled by the identical factor $e^{i\\pi/2}$." },
      {
        description: `Both states land at the same Bloch point, ${sameBlochPoint ? "as a global-phase pair must" : "(unexpected; recheck)"}.`,
      },
    ],
    finalAnswer: "Global phase ($\\gamma=\\pi/2$)",
  },
  explanation: {
    correctIdea: "Global phase means multiplying the whole state by one common factor, and both coefficients here were multiplied by the same i.",
    whyCorrect: "Both terms scale by the same factor, which is the definition of a global phase, and a global phase is unobservable in any basis.",
    whyWrong: [
      { optionId: "b", text: "A relative phase touches one coefficient and leaves the other alone. Here both picked up the same factor, which is what makes it global." },
      { optionId: "c", text: "i can look too exotic to be a global phase, but any unit-modulus factor qualifies, i included, and here the relationship is just $|\\psi_2\\rangle = i|\\psi_1\\rangle$." },
    ],
  },
};
