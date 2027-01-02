import { exactTwoLevelTransitionProbability } from "@/lib/quantum/approximationMethods";
import type { NumericProblem } from "@/lib/problems/types";

const omegaTrue = 2 * Math.PI * 18e6;
let bestT = 0;
let bestP = -1;
const steps = 4000;
const tMax = 20e-9;
for (let i = 0; i <= steps; i++) {
  const t = (i / steps) * tMax;
  // 50 steps, not the default 2000: the peak lands on the same scan point, and
  // this runs at import, so every page and test that loads problems waits for it.
  const p = exactTwoLevelTransitionProbability(0, 0, omegaTrue, t, 50);
  if (p > bestP) {
    bestP = p;
    bestT = t;
  }
}
const omegaRecovered = Math.PI / (2 * bestT);
const value = omegaRecovered / (2 * Math.PI) / 1e6; // MHz

export const recoverOmegaFromScan: NumericProblem = {
  meta: {
    slug: "recover-omega-from-scan",
    title: "Recovering Ω From a Rabi Calibration Scan",
    course: "control-and-readout",
    lesson: "quantum-hardware/control-and-readout/calibration",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["calibration", "rabi"],
    prerequisites: ["quantum-hardware/control-and-readout/calibration"],
  },
  question: {
    type: "numeric",
    prompt: "On resonance, with $P_1(t)=\\sin^2(\\Omega t)$, a Rabi calibration scan finds its first population peak at $t \\approx 13.89$ ns. What Rabi frequency (in MHz, i.e. $\\Omega/(2\\pi)$) does this recover?",
    inputHint: "in MHz",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.05,
    incorrectFeedback: "Solve the peak condition $\\Omega = \\pi/(2t_\\pi)$ using the observed peak time, then divide by $2\\pi$ to convert rad/s to Hz. An answer about six times too large usually means the $2\\pi$ conversion was skipped.",
    // The two mistakes this problem actually produces, each with its own
    // arithmetic. Both are near the right answer in kind rather than in value,
    // which is exactly when a student cannot tell which mistake they made.
    nearMisses: [
      {
        value: 113.1,
        tolerance: 0.5,
        feedback:
          "113.1 is $\\Omega$ itself in Mrad/s, not $\\Omega/(2\\pi)$ in MHz. $\\pi/(2\\times 13.89\\ \\text{ns}) = 1.131\\times  10^{8}$ rad/s; the question asks for the frequency, so divide by $2\\pi$ to get a frequency in MHz.",
      },
      {
        value: 36,
        tolerance: 0.5,
        feedback:
          "36 comes from $\\Omega = \\pi/t_\\pi$ rather than $\\pi/(2t_\\pi)$, and it is the answer under the other common convention. Many papers define $\\Omega$ through $P_{1} = \\sin^{2}(\\Omega t/2)$, where the first peak sits at $\\Omega t = \\pi$. This track uses the convention $P_{1} = \\sin^{2}(\\Omega t)$, so the first peak sits at $\\Omega t = \\pi/2$ and $\\Omega = \\pi/(2t_\\pi)$. The two definitions differ by exactly the factor of two you have here, which is why a Rabi frequency is meaningless until its convention is stated.",
      },
    ],
  },
  hints: [
    { text: "The scan hands you the observed $\\pi$-pulse time. The peak condition ties that time to $\\Omega$; solve it for $\\Omega$ before doing any unit conversion." },
    { text: "$\\Omega = \\pi/(2t_\\pi)$ with $t_\\pi \\approx 13.89$ ns. This gives rad/s; divide by $2\\pi$ for Hz, then scale to MHz." },
    { text: "Convert to MHz. As a check on your arithmetic, in this track's convention $\\Omega/(2\\pi)$ comes out equal to $1/(4t_\\pi)$." },
  ],
  solution: {
    steps: [{ description: "$\\Omega = \\pi/(2\\times 13.89\\ \\text{ns})$ $\\approx 2\\pi\\times 18.0$ MHz: the calibration gives the drive strength to within scan resolution." }],
    finalAnswer: "≈18.0 MHz",
  },
  explanation: {
    correctIdea: "$1/(4\\times13.89\\ \\text{ns}) = 18.0$ MHz: one measured peak time fixes how strong the drive really is at the qubit.",
    whyCorrect: "The first population maximum sits where $\\Omega t = \\pi/2$, so one inversion turns a measured peak time into a drive strength: $\\Omega = \\pi/(2t)$ with $t = 13.89$ ns gives $2\\pi \\times  18.0$ MHz. A numerical scan of the exact two-level solution finds the same peak.",
    whyWrong: ["Taking the peak to be at $\\Omega t = \\pi$ instead of $\\pi/2$ gives 36 MHz, and leaving out the division by $2\\pi$ gives 113, which is $\\Omega$ in Mrad/s."],
  },
};
