import { runGrover } from "@/lib/quantum/grover";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const value = runGrover(4, [3], 0).probabilities()[3];
if (Math.abs(value - 1 / 16) > 1e-9) throw new Error("zeroIterationsBaseline: expected exactly 1/16 at zero iterations.");

export const zeroIterationsBaseline: MultipleChoiceProblem = {
  meta: {
    slug: "zero-iterations-baseline",
    title: "Grover's Success Probability at Zero Iterations",
    course: "quantum-algorithms-i",
    lesson: "quantum-computing/quantum-algorithms-i/grovers-algorithm-amplitude-amplification",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["grovers-algorithm"],
    prerequisites: ["quantum-computing/quantum-algorithms-i/grovers-algorithm-amplitude-amplification"],
  },
  question: {
    type: "multiple-choice",
    prompt: "For a Grover search over $N = 16$ basis states with one marked state, what is $P(\\text{marked})$ after 0 Grover iterations (i.e., just measuring the uniform superposition directly)?",
    options: [
      { id: "a", text: "1/16" },
      { id: "b", text: "1/4" },
      { id: "c", text: "1/2" },
      { id: "d", text: "0" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "1/4 is $1/\\sqrt{N}$, the amplitude rather than the probability. The Born rule squares it.",
      c: "Nothing here gives 50/50 odds. The starting state spreads uniformly over all 16 outcomes.",
      d: "The marked item already carries amplitude before any iteration, so its probability is not 0 at the start.",
    },
    defaultIncorrectFeedback: "With no iterations the state is still the uniform superposition over all 16 basis states. Find the marked state's amplitude there and apply the Born rule.",
  },
  hints: [
    { text: "With zero iterations, no oracle or diffusion has been applied. Write down the state you would be measuring." },
    { text: "It is the uniform superposition: each of the $N = 16$ basis states carries the same amplitude, $1/\\sqrt{N}$." },
    { text: "The marked state is one of those basis states. The Born rule turns its amplitude into a probability." },
  ],
  solution: {
    steps: [{ description: "After $k$ iterations the probability is $\\sin^2((2k+1)\\theta)$, where $\\sin\\theta = 1/\\sqrt{N}$. At $k = 0$ this is $\\sin^2\\theta = (1/\\sqrt{16})^2 = 1/16$, the same odds as one blind classical guess." }],
    finalAnswer: "$P = 1/16 = 0.0625$",
  },
  explanation: {
    correctIdea: "Zero iterations means zero amplification: Grover's algorithm starts at the classical guessing baseline.",
    whyCorrect: "Measuring turns the marked state's amplitude of $1/4$ into a probability of $1/16$. Only the oracle and diffusion together move more weight onto it.",
    whyWrong: [
      { optionId: "b", text: "Reports the amplitude, $1/\\sqrt{N}$, rather than its square. The Born rule squares it." },
      { optionId: "c", text: "Would need a two-outcome state. The starting superposition spreads over all 16." },
      { optionId: "d", text: "Gives the marked item no amplitude at all, but the uniform superposition weights it like every other." },
    ],
  },
};
