import { blochStateFromAngles, stateToBlochVector } from "@/lib/quantum/bloch";
import type { NumericProblem } from "@/lib/problems/types";

const theta = (2 * Math.PI) / 3;
const phi = Math.PI / 3;
const blochVector = stateToBlochVector(blochStateFromAngles({ theta, phi }));

export const blochXCoordinateCalculation: NumericProblem = {
  meta: {
    slug: "bloch-x-coordinate-calculation",
    title: "Computing a Bloch Sphere x-Coordinate",
    course: "qubits-and-quantum-states",
    lesson: "quantum-computing/qubits-and-quantum-states/the-bloch-sphere",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["bloch-sphere", "spherical-coordinates"],
    prerequisites: ["quantum-computing/qubits-and-quantum-states/the-bloch-sphere"],
  },
  question: {
    type: "numeric",
    prompt:
      "A state has Bloch angles $\\theta = 2\\pi/3$, $\\varphi = \\pi/3$. Using $x=\\sin\\theta\\cos\\varphi$, find $x$.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: blochVector.x,
    tolerance: 0.01,
    incorrectFeedback: "Compute $\\sin(2\\pi/3)$ and $\\cos(\\pi/3)$ separately first, then multiply them.",
    nearMisses: [
      { value: Math.cos(theta) * Math.cos(phi), tolerance: 0.01, feedback: "You used $\\cos \\theta$ where the formula wants $\\sin \\theta$. $\\cos \\theta$ is the $z$-coordinate; $x$ uses $\\sin \\theta$ to set the distance from the polar axis." },
      { value: Math.sin(theta), tolerance: 0.01, feedback: "$\\sin \\theta$ alone says how far from the polar axis the point sits, but not which direction round the equator. The $\\cos \\varphi$ factor supplies that." },
      { value: Math.sin(theta) * Math.sin(phi), tolerance: 0.01, feedback: "$\\sin \\theta \\sin \\varphi$ is the $y$-coordinate. The $x$-coordinate takes the cosine of $\\varphi$." },
    ],
  },
  hints: [
    { text: "The formula needs two trig values. In degrees, $\\theta = 120^{\\circ}$ and $\\varphi = 60^{\\circ}$." },
    { text: "120° is in the second quadrant, where sine is positive and $\\sin(180^{\\circ} - x) = \\sin(x)$. Reduce sin(120°) to a first-quadrant value you know, and do the same for cos(60°)." },
    { text: "Multiply the two factors, then check the sign: $\\cos \\varphi$ is positive here, so $x$ should land on the positive side." },
  ],
  solution: {
    steps: [
      { description: "Evaluate $\\sin\\theta$.", latex: "\\sin\\!\\left(\\frac{2\\pi}{3}\\right) = \\frac{\\sqrt3}{2}" },
      { description: "Evaluate $\\cos\\varphi$.", latex: "\\cos\\!\\left(\\frac{\\pi}{3}\\right) = \\frac12" },
      { description: "Multiply.", latex: "x = \\frac{\\sqrt3}{2}\\cdot\\frac12 = \\frac{\\sqrt3}{4} \\approx 0.433" },
    ],
    finalAnswer: `$x \\approx ${blochVector.x.toFixed(3)}$`,
  },
  explanation: {
    correctIdea: "The Bloch $x$-coordinate combines both angles: $\\sin(\\theta)$ sets how far from the polar axis the point sits, and $\\cos(\\varphi)$ projects that onto the $x$-axis specifically.",
    whyCorrect: `Building the state from these angles and reading off its Bloch vector gives $x \\approx ${blochVector.x.toFixed(4)}$, matching $\\sin(2\\pi/3)\\cos(\\pi/3)$.`,
    whyWrong: [
      "Using $\\cos(\\theta)$ instead of $\\sin(\\theta)$ confuses the $x$-coordinate formula with the $z$-coordinate formula $(z = \\cos \\theta)$.",
      "Forgetting the $\\cos(\\varphi)$ factor entirely would give $\\sin(\\theta)$ alone, ignoring which direction around the equator the point sits.",
    ],
  },
};
