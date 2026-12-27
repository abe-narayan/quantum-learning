import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";
import { rotationZ, applySingleQubitGate } from "@/lib/quantum/gates";
import { stateToBlochAngles } from "@/lib/quantum/bloch";
import type { NumericProblem } from "@/lib/problems/types";

const plusState = new StateVector([new Complex(Math.SQRT1_2), new Complex(Math.SQRT1_2)]);
const rotated = applySingleQubitGate(plusState, rotationZ(1.3), 0);
const theta = stateToBlochAngles(rotated).theta;

export const thetaPreservedUnderRz: NumericProblem = {
  meta: {
    slug: "theta-preserved-under-rz",
    title: "Bloch θ After Rz(1.3) on |+⟩",
    course: "qubits-and-quantum-states",
    lesson: "quantum-computing/qubits-and-quantum-states/single-qubit-rotations",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["rotations", "rz", "bloch-sphere"],
    prerequisites: ["quantum-computing/qubits-and-quantum-states/single-qubit-rotations"],
  },
  question: {
    type: "numeric",
    prompt: "Starting from $|+\\rangle$ (where $\\theta=\\pi/2$), apply $R_z(1.3)$. What is the resulting Bloch angle $\\theta$, in radians?",
    inputHint: "as a decimal, in radians",
  },
  answer: {
    type: "numeric",
    value: theta,
    tolerance: 0.02,
    incorrectFeedback: "Recall which Bloch coordinate Rz changes and which it leaves alone. The lesson states this as a testable claim.",
    nearMisses: [
      { value: 1.3, feedback: "1.3 is the rotation angle you applied. It advances the longitude $\\varphi$, and leaves the latitude $\\theta$ where it was." },
      { value: Math.PI / 2 + 1.3, tolerance: 0.02, feedback: "You added the rotation angle to $\\theta$. Rz adds to $\\varphi$ instead; $\\theta$ is measured from the very axis Rz turns about, so it cannot change." },
      { value: 0, feedback: "$\\theta = 0$ is the north pole, $|0\\rangle$. $|+\\rangle$ sits on the equator and Rz keeps it there." },
    ],
  },
  hints: [
    { text: "$R_{z}(\\theta)$ is a rotation about the $z$-axis." },
    { text: "A rotation about the $z$-axis changes longitude $(\\varphi)$ but never latitude $(\\theta)$." },
    { text: "$|+\\rangle$ starts at $\\theta = \\pi/2$. What does $R_{z}(1.3)$ do to that value?" },
  ],
  solution: {
    steps: [
      { description: "$|+\\rangle$ has Bloch angle $\\theta=\\pi/2$." },
      { description: "$R_z(\\theta)$ changes only $\\varphi$, never $\\theta$, regardless of the rotation angle used." },
      { description: "So after $R_z(1.3)$, $\\theta$ is still exactly $\\pi/2$, no matter that the applied angle (1.3) has nothing to do with $\\theta$ itself." },
    ],
    finalAnswer: `$\\theta \\approx ${theta.toFixed(3)}$ (i.e. $\\pi/2$)`,
  },
  explanation: {
    correctIdea: "Rz rotates about the axis $\\theta$ is measured from, so it structurally cannot change $\\theta$, for any rotation angle.",
    whyCorrect: "This is confirmed directly: applying $R_{z}(1.3)$, an angle with no special relationship to $\\pi/2$, still leaves $\\theta$ completely unchanged.",
    whyWrong: [
      "Assuming the applied angle (1.3) adds to or replaces $\\theta$. That is what Rz does to $\\varphi$, not to $\\theta$.",
      "Assuming every rotation changes both $\\theta$ and $\\varphi$. That holds for Rx and Ry, but not for Rz.",
    ],
  },
};
