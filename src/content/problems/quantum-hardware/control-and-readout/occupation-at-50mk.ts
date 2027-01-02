import { thermalPhotonOccupation } from "@/lib/quantum/thermalPhysics";
import type { NumericProblem } from "@/lib/problems/types";

const value = thermalPhotonOccupation(5e9, 0.05);

export const occupationAt50Mk: NumericProblem = {
  meta: {
    slug: "occupation-at-50mk",
    title: "Thermal Occupation for a 5 GHz Qubit at 50 mK",
    course: "control-and-readout",
    lesson: "quantum-hardware/control-and-readout/cryogenic-systems",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["cryogenics"],
    prerequisites: ["quantum-hardware/control-and-readout/cryogenic-systems"],
  },
  question: {
    type: "numeric",
    prompt: "Using $\\bar n=1/(\\exp(\\hbar\\omega/k_BT)-1)$, what is the thermal photon occupation for a 5 GHz qubit at $T = 50$ mK? Here $\\omega = 2\\pi \\times 5\\times10^9$ rad/s, $\\hbar = 1.055\\times10^{-34}$ J s and $k_B = 1.381\\times10^{-23}$ J/K.",
    inputHint: "as a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.001,
    incorrectFeedback: "Expect a value between the 15 mK $(\\sim 10^{-7})$ and 100 mK (~0.10) results. Because $\\bar{n}$ depends on T through an exponential, it is not a linear interpolation between them.",
    nearMisses: [
      { value: 0.87, tolerance: 0.01, feedback: "This comes from using $5\\times10^9$ as $\\omega$. It is the frequency $f$; $\\omega = 2\\pi f$." },
    ],
  },
  hints: [
    { text: "Use the same formula and constants as the lesson's table." },
    { text: "$\\hbar\\omega/k_BT$ will be a moderately large number, giving a small but not negligible $\\bar{n}$." },
    { text: "Compare your answer to the lesson's 15 mK $(\\sim 1.1\\times 10^{-7})$ and 100 mK (~0.10) values. 50 mK should sit between them, though not linearly." },
  ],
  solution: {
    steps: [{ description: "Direct substitution into the Bose-Einstein formula with $f = 5$ GHz, $T = 0.05$ K gives $\\bar{n} \\approx 0.0083$." }],
    finalAnswer: "≈0.0083",
  },
  explanation: {
    correctIdea: "At 50 mK a 5 GHz mode holds about 0.008 thermal photons, far below one. Dilution refrigerators aim well under 100 mK for this reason.",
    whyCorrect: "At 5 GHz and 50 mK the exponent $\\hbar\\omega/k_BT$ is about 4.8, so $e^{4.8} - 1 \\approx 120$ and the occupation lands near 1/120. Well below one thermal quantum means the qubit really does sit in its ground state between operations.",
    whyWrong: ["An answer larger than the 100 mK value (0.10) would be inconsistent with $\\bar{n}$ decreasing as temperature decreases."],
  },
};
