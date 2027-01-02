import type { NumericProblem } from "@/lib/problems/types";

function groverIterateProb(theta: number, m: number): number {
  return Math.sin((2 * m + 1) * theta) ** 2;
}

const theta = Math.PI / 12;
const m = 2;
const value = groverIterateProb(theta, m);

export const amplitudeEstimationGroverIterateProbability: NumericProblem = {
  meta: {
    slug: "amplitude-estimation-grover-iterate-probability",
    title: "Grover-Iterate Success Probability for θ=π/12, m=2",
    course: "algorithmic-frontiers",
    lesson: "apex/algorithmic-frontiers/amplitude-estimation-without-phase-estimation",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["amplitude-estimation", "grover-iterate", "closed-form"],
    prerequisites: ["apex/algorithmic-frontiers/amplitude-estimation-without-phase-estimation"],
  },
  question: {
    type: "numeric",
    prompt:
      "For an amplitude-estimation state with $\\theta = \\pi/12$ (so $a = \\sin^2\\theta$), use the closed form $P(1|m) = \\sin^2((2m+1)\\theta)$ to compute the Grover-iterate success probability after $m = 2$ iterations.",
    inputHint: "as a decimal between 0 and 1",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "Compute $(2m+1)\\theta = 5\\cdot(\\pi/12) = 75^{\\circ}$, then square its sine: $\\sin^2(75^{\\circ})$.",
    nearMisses: [
      {
        value: Math.sin(theta) ** 2,
        feedback:
          "That is $\\sin^2\\theta$, the starting amplitude a before any iterate runs. The (2m+1) factor is what the two iterates buy you: the rotation angle is $5\\theta$, not $\\theta$.",
      },
      {
        value: Math.sin((2 * m + 1) * theta),
        tolerance: 0.005,
        feedback: "That is sin(75°) itself. The closed form returns a probability, so the sine still has to be squared.",
      },
    ],
  },
  hints: [
    { text: "Work out the angle inside the sine first: write $\\theta = \\pi/12$ in degrees, and put $m = 2$ into $2m+1$." },
    { text: "$\\theta = 15^{\\circ}$ and $2m+1 = 5$, so the angle is $75^{\\circ}$." },
    { text: "Sanity-check the size before you compute it: 75° is close to the 90° where the closed form would return exactly 1, so the answer should sit well above the starting $a = \\sin^2(15^{\\circ}) \\approx 0.067$." },
  ],
  solution: {
    steps: [
      { description: "$\\theta = 15^{\\circ}$, and at $m = 2$, $(2m+1)\\theta = 5\\cdot 15^{\\circ} = 75^{\\circ}$." },
      { description: "$\\sin(75^{\\circ}) \\approx 0.9659$, so $P(1|m = 2) = \\sin^2(75^{\\circ}) \\approx 0.9330$." },
      { description: "Note the leverage. The starting amplitude is $a = \\sin^2(15^{\\circ}) \\approx 0.067$, so two iterates carry the success probability from about 7% to about 93%." },
    ],
    finalAnswer: `≈${value.toFixed(4)}`,
  },
  explanation: {
    correctIdea:
      "The amplitude-estimation Grover iterate obeys the same closed-form rotation formula as ordinary Grover amplitude amplification, $\\sin^2((2k+1)\\theta)$, with $\\theta$ defined by $\\sin^2\\theta = a$ instead of $\\sin^2\\theta = 1/N$.",
    whyCorrect:
      "Two applications of the iterate rotate the state to angle $5\\theta = 75^{\\circ}$ measured from the axis of the unmarked component, already close to the $90^{\\circ}$ at which the outcome would be certain. That shows how quickly amplitude amplification concentrates probability even from a fairly small starting amplitude $a = \\sin^2(15^{\\circ}) \\approx 0.067$.",
    whyWrong: [
      "Using $\\theta$ itself (15°) as the sine's angle, forgetting the (2m+1) factor, gives $\\sin^2(15^{\\circ}) \\approx 0.067$. That is the bare starting amplitude, not the post-iteration probability.",
    ],
  },
};
