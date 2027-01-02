import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";
import { rotationZ, applySingleQubitGate } from "@/lib/quantum/gates";
import { formatKetLatex } from "@/lib/quantum/format";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const plusState = new StateVector([new Complex(Math.SQRT1_2), new Complex(Math.SQRT1_2)]);
const result = applySingleQubitGate(plusState, rotationZ(Math.PI), 0);

export const rzPiOnPlusState: MultipleChoiceProblem = {
  meta: {
    slug: "rz-pi-on-plus-state",
    title: "Rz(π) Applied to |+⟩",
    course: "qubits-and-quantum-states",
    lesson: "quantum-computing/qubits-and-quantum-states/single-qubit-rotations",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["rotations", "rz"],
    prerequisites: ["quantum-computing/qubits-and-quantum-states/single-qubit-rotations"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Apply $R_z(\\pi)$ to $|+\\rangle$. Which named state results (up to global phase)?",
    options: [
      { id: "a", text: "$|{-}\\rangle$" },
      { id: "b", text: "$|{+i}\\rangle$" },
      { id: "c", text: "$|0\\rangle$" },
      { id: "d", text: "$|{-i}\\rangle$" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "That's the result of $R_z(\\pi/2)$ (worked out in the lesson's own worked example), not $R_z(\\pi)$. That is half the rotation angle the question asks for.",
      c: "$R_z$ never changes $\\theta$, so the result stays on the equator where $|+\\rangle$ began and cannot land on a pole.",
      d: "That would correspond to adding $3\\pi/2$ (or $-\\pi/2$) to $\\varphi$, not $\\pi$.",
    },
    defaultIncorrectFeedback: "A rotation about $z$ leaves the latitude $\\theta$ fixed and adds the rotation angle to the longitude $\\varphi$. $|+\\rangle$ starts at $\\varphi = 0$; add $\\pi$ to it and identify the resulting equatorial state.",
  },
  hints: [
    { text: "A rotation about $z$ leaves the latitude $\\theta$ fixed and adds the rotation angle to the longitude $\\varphi$." },
    { text: "$|+\\rangle$ has $\\varphi = 0$. Adding $\\pi$ gives $\\varphi = \\pi$, still on the equator." },
    { text: "An equatorial state can be written $\\frac{1}{\\sqrt2}(|0\\rangle + e^{i\\varphi}|1\\rangle)$. Put $\\varphi = \\pi$ into this and compare it with the named states." },
  ],
  solution: {
    steps: [
      { description: "$|+\\rangle$ has $\\theta=\\pi/2$, $\\varphi=0$." },
      { description: "$R_z(\\pi)$ adds $\\pi$ to $\\varphi$, giving $\\theta=\\pi/2$, $\\varphi=\\pi$, the coordinates of $|-\\rangle$." },
      { description: `Confirmed directly by applying the gate: the result is $${formatKetLatex(result)}$. This is $-i|{-}\\rangle$, and the factor $-i$ is a global phase.` },
    ],
    finalAnswer: "$|-\\rangle$",
  },
  explanation: {
    correctIdea: "Rz only moves the longitude: it adds the rotation angle to $\\varphi$. Tracking $\\varphi$ alone is enough to identify the resulting named state on the equator.",
    whyCorrect: "Starting at $\\varphi = 0$ and adding $\\pi$ lands exactly at $\\varphi = \\pi$, which is $|-\\rangle$'s defining longitude.",
    whyWrong: [
      { optionId: "b", text: "Applies half the requested angle. $R_{z}(\\pi/2)$ is the lesson's worked example, and it lands here instead." },
      { optionId: "c", text: "Moves the state off the equator, which Rz cannot do: it changes $\\varphi$ and leaves $\\theta$ alone." },
      { optionId: "d", text: "Adds $3\\pi/2$ to $\\varphi$ rather than $\\pi$, going three quarters of the way round instead of half." },
    ],
  },
};
