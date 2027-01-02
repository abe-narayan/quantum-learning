import type { NumericProblem } from "@/lib/problems/types";

const j = 0.5;
const value = j * (j + 1);

export const spinSquaredEigenvalue: NumericProblem = {
  meta: {
    slug: "spin-squared-eigenvalue",
    title: "S² Eigenvalue for Spin-1/2 (in units of ħ²)",
    course: "angular-momentum-and-spin",
    lesson: "quantum-mechanics/angular-momentum-and-spin/spin-one-half-systems",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["spin"],
    prerequisites: ["quantum-mechanics/angular-momentum-and-spin/spin-one-half-systems"],
  },
  question: {
    type: "numeric",
    prompt: "What is the eigenvalue of $S^{2}$ for a spin-1/2 particle, in units of $\\hbar^{2}$?",
    inputHint: "as a decimal or a fraction",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "$S^{2}$ has eigenvalue $j(j+1)$ in units of $\\hbar^{2}$. Evaluate it at $j = 1/2$.",
    nearMisses: [
      { value: 0.25, feedback: "0.25 is $j^{2}$, not $j(j+1)$. The eigenvalue of $S^{2}$ exceeds the square of the largest $S_z$ value, which is why even a state with $S_z=+\\hbar/2$ for certain keeps a nonzero spread in $S_x$ and $S_y$." },
      { value: 0.5, feedback: "0.5 is $j$ itself, the spin label. The $S^{2}$ eigenvalue is $j(j+1)$ in units of $\\hbar^{2}$." },
      { value: 1.5, feedback: "1.5 is j+1. Both factors are needed: multiply j by j+1." },
    ],
  },
  hints: [
    { text: "The general eigenvalue of $J^{2}$ is $j(j+1)$, in units of $\\hbar^{2}$." },
    { text: "Substitute $j = 1/2$ into both factors: the second one is $j+1$, not $j$." },
    { text: "Multiply the two. As a check, the answer should exceed $j^{2} = 1/4$, the excess being the spread that $S_x$ and $S_y$ keep." },
  ],
  solution: {
    steps: [{ description: "The eigenvalue of $S^{2}$ is $j(j+1)\\hbar^{2}$. At $j = 1/2$ this is $(1/2)(3/2) = 3/4 = 0.75$, in units of $\\hbar^{2}$." }],
    finalAnswer: "0.75",
  },
  explanation: {
    correctIdea: "Every spin-1/2 state has $S^{2} = \\tfrac34\\hbar^{2}$: each of the three components is $\\hbar/2$ times a Pauli matrix, and every Pauli matrix squares to the identity, so the three squares add to $\\tfrac34\\hbar^{2}$.",
    whyCorrect: "The general formula $j(j+1)$ at $j = 1/2$ gives the same $3/4$.",
    whyWrong: ["Answering 0.25 uses $j^{2}$ instead of $j(j+1)$. The two quantities coincide only at $j = 0$."],
  },
};
