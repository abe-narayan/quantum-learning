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
    incorrectFeedback: "Check three things: $\\omega = 2\\pi\\times 5\\times10^9$ rad/s, the temperature is in kelvin (50 mK = 0.050 K), and the 1 is subtracted from the exponential before you take the reciprocal.",
    nearMisses: [
      { value: 0.87, tolerance: 0.01, feedback: "This comes from using $5\\times10^9$ as $\\omega$. It is the frequency $f$; $\\omega = 2\\pi f$." },
    ],
  },
  hints: [
    { text: "Work out the exponent $x = \\hbar\\omega/k_BT$ on its own first, with $T$ in kelvin." },
    { text: "The top of that fraction is $\\hbar$ times $2\\pi\\times5\\times10^9$ rad/s, and the bottom is $k_B$ times 0.050 K. Both are energies in joules, so $x$ has no units." },
    { text: "Raise $e$ to the power $x$, subtract 1, and take the reciprocal." },
  ],
  solution: {
    steps: [
      { description: "The exponent is $x = \\frac{\\hbar\\omega}{k_BT} = \\frac{(1.055\\times10^{-34})(2\\pi\\times5\\times10^9)}{(1.381\\times10^{-23})(0.050)} = \\frac{3.314\\times10^{-24}\\,\\text{J}}{6.905\\times10^{-25}\\,\\text{J}} \\approx 4.80$." },
      { description: "Then $\\bar{n} = \\frac{1}{e^{4.80}-1} = \\frac{1}{121.5-1} \\approx 0.0083$." },
    ],
    finalAnswer: "≈0.0083",
  },
  explanation: {
    correctIdea: "At 50 mK a 5 GHz mode holds about 0.008 thermal photons, far below one. Dilution refrigerators aim well under 100 mK for this reason.",
    whyCorrect: "At 5 GHz and 50 mK the exponent $\\hbar\\omega/k_BT$ is about 4.8, so $e^{4.8} - 1 \\approx 120$ and the occupation lands near 1/120. Well below one thermal quantum means the qubit, left to settle, is in its ground state about 99% of the time.",
    whyWrong: ["An answer larger than the 100 mK value (0.10) would be inconsistent with $\\bar{n}$ decreasing as temperature decreases."],
  },
};
