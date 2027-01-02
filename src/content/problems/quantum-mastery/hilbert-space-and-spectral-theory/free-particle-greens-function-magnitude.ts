import type { NumericProblem } from "@/lib/problems/types";

// G_0(x,x';E) = -(i/k) e^{ik|x-x'|}, |G_0| = 1/k, k = sqrt(2E).
const E = 8;
const k = Math.sqrt(2 * E);
const magnitude = 1 / k;

export const freeParticleGreensFunctionMagnitude: NumericProblem = {
  meta: {
    slug: "free-particle-greens-function-magnitude",
    title: "Magnitude of the Free-Particle Green's Function",
    course: "hilbert-space-and-spectral-theory",
    lesson: "quantum-mastery/hilbert-space-and-spectral-theory/greens-functions-and-resolvents",
    difficulty: "master",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["greens-functions", "resolvent", "free-particle"],
    prerequisites: ["quantum-mastery/hilbert-space-and-spectral-theory/greens-functions-and-resolvents"],
  },
  question: {
    type: "numeric",
    prompt:
      "Using $G_0(x,x';E) = -(i/k)\\,e^{ik|x-x'|}$ with $k = \\sqrt{2E}$, compute $|G_0(x,x';E)|$ for $E = 8$ (natural units). (Hint: $|e^{i\\theta}|=1$ for any real $\\theta$.)",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: magnitude,
    tolerance: 0.005,
    incorrectFeedback: "Since $|e^{ik|x-x'|}|=1$ exactly (a pure phase), $|G_0|=|-i/k|=1/k$. Compute $k = \\sqrt{2\\times 8}$ first.",
    nearMisses: [
      { value: 0.0625, tolerance: 0.002, feedback: "$1/k^2$ squares the magnitude. $|G_0|$ is itself a magnitude, so it is the reciprocal of $k$, not of $k^2$." },
      { value: 4, feedback: "4 is k. The Green's function's magnitude is its reciprocal." },
      { value: 0.125, tolerance: 0.002, feedback: "0.125 is $1/E$ or $1/(2k)$. The prefactor is $-i/k$, so neither $E$ nor $2k$ belongs in the denominator, only $k = \\sqrt{2E}$." },
    ],
  },
  hints: [
    { text: "$e^{ik|x-x'|}$ is a pure phase for real $k$, so its magnitude is exactly 1 regardless of $x$ and $x'$." },
    { text: "So the magnitude comes only from the prefactor $-i/k$." },
    { text: "$k = \\sqrt{2E} = \\sqrt{16} = 4$." },
  ],
  solution: {
    steps: [
      { description: "The phase factor has magnitude 1.", latex: "|e^{ik|x-x'|}|=1" },
      { description: "So the whole Green's function's magnitude is just $1/k$.", latex: "|G_0|=\\left|\\frac{-i}{k}\\right|=\\frac1k" },
      { description: "Compute $k$ from $E = 8$.", latex: "\\begin{gathered} k=\\sqrt{2E}=\\sqrt{16}=4 \\\\ \\Rightarrow |G_0|=\\frac14=0.25 \\end{gathered}" },
    ],
    finalAnswer: "$|G_0(x,x';8)| = 0.25$, independent of the specific $x$ and $x'$ (only $|x-x'|$ would affect the phase, not the magnitude).",
  },
  explanation: {
    correctIdea:
      "The free-particle Green's function's magnitude depends only on E (through k), never on the specific positions. Only its phase carries position information.",
    whyCorrect: "Direct consequence of $|e^{i\\theta}|=1$ for any real phase $\\theta = k|x-x'|$, applied to the boxed closed form derived in the lesson.",
    whyWrong: [
      "Computing $|G_0|$ as $1/k^2$ (squaring $k$ rather than taking the reciprocal of $k$ itself) confuses the Green's function's magnitude with a probability-density-like quantity. $|G_0|$ is a magnitude, not a squared magnitude.",
    ],
  },
};
