import type { NumericProblem } from "@/lib/problems/types";

const tPiObserved = 20e-9; // seconds
const omegaActual = Math.PI / (2 * tPiObserved); // rad/s
const value = omegaActual / (2 * Math.PI) / 1e6; // MHz

export const miscalibrationPercentageError: NumericProblem = {
  meta: {
    slug: "miscalibration-percentage-error",
    title: "The Actual Ω When the Peak Is Found at 20 ns Instead of 13.89 ns",
    course: "control-and-readout",
    lesson: "quantum-hardware/control-and-readout/calibration",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["calibration"],
    prerequisites: ["quantum-hardware/control-and-readout/calibration"],
  },
  question: {
    type: "numeric",
    prompt: "A Rabi calibration scan finds its first peak at $t = 20$ ns instead of the 13.89 ns expected for an assumed $\\Omega = 2\\pi\\times 18$ MHz. What is the actual $\\Omega/(2\\pi)$, in MHz?",
    inputHint: "in MHz",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.1,
    incorrectFeedback: "Two common slips here. Using the assumed 13.89 ns instead of the observed 20 ns just reproduces the assumed 18 MHz and defeats the calibration check. Or the units went wrong: the peak condition gives $\\Omega$ in rad/s, and the question asks for $\\Omega/(2\\pi)$ in MHz.",
    nearMisses: [
      { value: 18, tolerance: 0.2, feedback: "18 MHz is the assumed value the calibration is testing. Feeding the observed 20 ns peak back through the peak condition is what reveals the true $\\Omega$." },
      { value: 25, tolerance: 0.2, feedback: "25 MHz comes from reading the peak condition as $t = \\pi/\\Omega$ instead of $t = \\pi/(2\\Omega)$, or from dividing the rad/s result by $\\pi$ rather than by $2\\pi$. Check against the assumed numbers: $\\Omega = 2\\pi\\times 18$ MHz has to give a peak at 13.89 ns." },
    ],
  },
  hints: [
    { text: "Calibration reasons backward from data. The observed peak location, not the assumed one, tells you the true pulse duration, and the peak condition ties that duration to the actual Rabi frequency. Solve that relation for $\\Omega$." },
    { text: "The peak condition here reads $\\Omega_{\\text{actual}} = \\pi/(2t_{\\text{obs}})$, with $t_{\\text{obs}}$ the observed 20 ns." },
    { text: "That gives $\\Omega$ in rad/s. Divide by $2\\pi$ to get Hz, then convert to MHz. As a sanity check, the result should come out well below the assumed 18 MHz." },
  ],
  solution: {
    steps: [
      { description: "The observed peak sits at $t_{\\text{obs}}$ = 20 ns, so $\\Omega_{\\text{actual}} = \\pi/(2\\times20\\times10^{-9}\\,\\text{s}) \\approx 7.854\\times10^7$ rad/s." },
      { description: "$\\Omega_{\\text{actual}}/(2\\pi) \\approx 7.854\\times10^7/(2\\pi)$ Hz $= 1.25\\times10^7$ Hz = 12.5 MHz." },
    ],
    finalAnswer: "≈12.5 MHz",
  },
  explanation: {
    correctIdea: "The drive is weaker than assumed, 12.5 MHz instead of 18. An X pulse timed for 18 MHz would turn the qubit only about 125°, not 180°.",
    whyCorrect: "The peak arrives when $\\Omega t$ reaches $\\pi/2$, so peak time and drive strength are reciprocal. Seeing the peak at 20 ns instead of the assumed 13.89 ns means $\\Omega$ is smaller than assumed by exactly that ratio: 18 × 13.89/20 ≈ 12.5 MHz.",
    whyWrong: ["Using the assumed $t_\\pi$ (13.89 ns) instead of the observed one (20 ns) would just reproduce the wrong, already-assumed 18 MHz value, missing the point of the calibration check."],
  },
};
