import type { NumericProblem } from "@/lib/problems/types";

// D_L(0) = L / pi, the Dirichlet kernel's peak height (removable singularity value).
const L = 50;
const peakHeight = L / Math.PI;

export const dirichletKernelPeakHeight: NumericProblem = {
  meta: {
    slug: "dirichlet-kernel-peak-height",
    title: "How Tall Is the Delta-Sequence's Peak?",
    course: "hilbert-space-and-spectral-theory",
    lesson: "quantum-mastery/hilbert-space-and-spectral-theory/continuous-spectra-and-rigged-hilbert-space",
    difficulty: "master",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["rigged-hilbert-space", "delta-function", "fourier"],
    prerequisites: ["quantum-mastery/hilbert-space-and-spectral-theory/continuous-spectra-and-rigged-hilbert-space"],
  },
  question: {
    type: "numeric",
    prompt:
      "The truncated momentum-eigenstate overlap $D_L(q)=\\sin(qL)/(\\pi q)$ is written for $q\\neq0$: at $q=0$ it reads $0/0$. What value does $D_L(q)$ approach as $q\\to 0$ when $L=50$?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: peakHeight,
    tolerance: 0.05,
    incorrectFeedback: "Take the limit: near $q=0$, $\\sin(qL)\\approx qL$. Put that into the fraction with $L=50$.",
    nearMisses: [
      { value: 50, tolerance: 0.1, feedback: "50 is L, forgetting the $1/\\pi$. That factor is fixed by the kernel's normalization: its total area stays 1 for every L." },
      { value: 50 * Math.PI, tolerance: 0.2, feedback: "$\\pi$ multiplies rather than divides here: the kernel is $\\sin(qL)/(\\pi q)$, so $\\pi$ sits in the denominator." },
    ],
  },
  hints: [
    { text: "Near $q=0$, what is $\\sin(qL)$ approximately?" },
    { text: "Put that into the fraction and see what cancels." },
  ],
  solution: {
    steps: [
      { description: "Take the $q$→0 limit of $D_L(q)$ using sin(qL)≈qL for small $q$.", latex: "D_L(0)=\\lim_{q\\to0}\\frac{\\sin(qL)}{\\pi q}=\\frac{L}{\\pi}" },
      { description: "Substitute $L = 50$.", latex: "D_{50}(0)=\\frac{50}{\\pi}\\approx15.915" },
    ],
    finalAnswer: "$D_{50}(0) \\approx 15.915$",
  },
  explanation: {
    correctIdea:
      "The Dirichlet kernel's peak height grows linearly with the truncation half-width $L$, while its total area stays exactly 1 for every $L$. Those two facts are the picture behind $D_L \\to \\delta$ as $L\\to\\infty$. The statement itself is that $\\int D_L(q)f(q)\\,dq \\to f(0)$ for every test function $f$.",
    whyCorrect: "Direct evaluation of the lesson's derived closed form $D_L(q)=\\sin(qL)/(\\pi q)$ at its $q = 0$ limit.",
    whyWrong: [
      "Using $D_L(0)=L$ (forgetting the $1/\\pi$ factor) misses that the kernel's normalization, total area 1 for every $L$, is what fixes the $1/\\pi$. It is not a free constant.",
    ],
  },
};
