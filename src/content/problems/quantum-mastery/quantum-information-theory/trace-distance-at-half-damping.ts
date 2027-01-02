import type { NumericProblem } from "@/lib/problems/types";

export const traceDistanceAtHalfDamping: NumericProblem = {
  meta: {
    slug: "trace-distance-at-half-damping",
    title: "Trace Distance for Amplitude Damping at γ=0.5",
    course: "quantum-information-theory",
    lesson: "quantum-mastery/quantum-information-theory/trace-distance-and-fidelity",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["trace-distance", "amplitude-damping"],
    prerequisites: ["quantum-mastery/quantum-information-theory/trace-distance-and-fidelity"],
  },
  question: {
    type: "numeric",
    prompt:
      "Using the closed form $D(\\gamma) = 0.5\\sqrt{\\gamma^2 + (1-\\sqrt{1-\\gamma})^2}$ for the trace distance $D$ between $|+\\rangle$ and the state that amplitude damping of strength $\\gamma$ turns it into, compute $D$ at $\\gamma = 0.5$.",
    inputHint: "to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.289735,
    tolerance: 0.001,
    incorrectFeedback:
      "Substitute $\\gamma=0.5$ directly: $\\sqrt{1-0.5}=\\sqrt{0.5}\\approx 0.707107$, then $(1-0.707107)^2\\approx 0.085786$, plus $\\gamma^2=0.25$, square root, times 0.5.",
    nearMisses: [
      { value: 0.579471, tolerance: 0.002, feedback: "That is the square root before the factor of 1/2. Trace distance carries that half in front." },
      { value: 0.25, feedback: "0.25 is $\\gamma/2$, ignoring the second term under the root. The coherence loss contributes as well." },
    ],
  },
  hints: [
    { text: "At $\\gamma = 0.5$, work out the two terms under the square root one at a time: $\\gamma^2$, and $(1 - \\sqrt{1-\\gamma})^2$." },
    { text: "$(1 - 0.707107)^2 \\approx 0.085786$; $\\gamma^2 = 0.25$." },
    { text: "$D = 0.5\\sqrt{0.25 + 0.085786}$." },
  ],
  solution: {
    steps: [
      { description: "$\\sqrt{1-0.5}=\\sqrt{0.5}\\approx0.707107$" },
      { description: "$(1-0.707107)^2\\approx0.085786$, and $\\gamma^2=0.25$" },
      { description: "$D(0.5)=0.5\\sqrt{0.25+0.085786}=0.5\\sqrt{0.335786}\\approx0.5\\times0.579471$" },
    ],
    finalAnswer: "$D(0.5) \\approx 0.2897$.",
  },
  explanation: {
    correctIdea: "Amplitude damping moves population towards $|0\\rangle$ and also shrinks the coherence of $|+\\rangle$, and each change makes the output easier to tell apart from the input.",
    whyCorrect: "The difference between the two density matrices has diagonal entries $\\pm\\gamma/2$ and off-diagonal entries of size $(1-\\sqrt{1-\\gamma})/2$. Its two eigenvalues are plus and minus the square root of the sum of those squares, and the trace distance is half the sum of their sizes.",
  },
};
