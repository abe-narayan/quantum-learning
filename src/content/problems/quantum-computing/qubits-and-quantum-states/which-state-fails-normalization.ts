import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";
import type { MultipleChoiceProblem } from "@/lib/problems/types";

const candidateB = new StateVector([new Complex(0.5), new Complex(0.5)]);

export const whichStateFailsNormalization: MultipleChoiceProblem = {
  meta: {
    slug: "which-state-fails-normalization",
    title: "Which State Fails Normalization?",
    course: "qubits-and-quantum-states",
    lesson: "quantum-computing/qubits-and-quantum-states/quantum-states-and-state-vectors",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["normalization", "vector-space"],
    prerequisites: ["quantum-computing/qubits-and-quantum-states/quantum-states-and-state-vectors"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Which of these is **not** a valid (normalized) quantum state?",
    options: [
      { id: "a", text: "$0.6|0\\rangle + 0.8|1\\rangle$" },
      { id: "b", text: "$0.5|0\\rangle + 0.5|1\\rangle$" },
      { id: "c", text: "$\\frac{1}{\\sqrt2}|0\\rangle + \\frac{i}{\\sqrt2}|1\\rangle$" },
      { id: "d", text: "$\\frac{1+i}{2}|0\\rangle + \\frac{1-i}{2}|1\\rangle$" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "b",
    optionFeedback: {
      a: "Check again: $0.6^2 + 0.8^2 = 0.36 + 0.64 = 1$. This one **is** normalized.",
      c: "The $i$ on the second term doesn't change its modulus: $|i/\\sqrt2|^2 = 1/2$, same as the first term, and $1/2+1/2=1$. This one **is** normalized.",
      d: "Squaring a complex coefficient is not squaring its modulus: $((1+i)/2)^2$ is $i/2$, but $|(1+i)/2|^2 = (1^2+1^2)/4 = 1/2$. Each term contributes $1/2$ and the two sum to 1, so this one **is** normalized.",
    },
    defaultIncorrectFeedback: "Check each option's $|\\alpha|^2+|\\beta|^2$ and see which one doesn't sum to 1.",
  },
  hints: [
    { text: "Normalization is a condition on the squared magnitudes, not the coefficients themselves." },
    { text: "Call the coefficients of $|0\\rangle$ and $|1\\rangle$ $\\alpha$ and $\\beta$. Compute $|\\alpha|^2 + |\\beta|^2$ for each option and check whether it equals 1." },
    { text: "For a coefficient with an $i$ in it, write it as $x+iy$ with $x$ and $y$ real; its squared modulus is $x^2+y^2$." },
  ],
  solution: {
    steps: [
      { description: "Test $0.5|0\\rangle+0.5|1\\rangle$: $0.5^2+0.5^2 = 0.25+0.25 = 0.5 \\neq 1$." },
      {
        description: "The other three each check out to 1.",
        latex:
          "\\begin{aligned} &0.6^2+0.8^2 = 0.36+0.64 = 1 \\\\ &\\left|\\frac{1}{\\sqrt2}\\right|^2+\\left|\\frac{i}{\\sqrt2}\\right|^2 = \\frac12+\\frac12 = 1 \\\\ &\\left|\\frac{1+i}{2}\\right|^2+\\left|\\frac{1-i}{2}\\right|^2 = \\frac12+\\frac12 = 1 \\end{aligned}",
      },
    ],
    finalAnswer: `$0.5|0\\rangle+0.5|1\\rangle$: $|0.5|^2+|0.5|^2 = ${(candidateB.norm() ** 2).toFixed(2)} \\neq 1$`,
  },
  explanation: {
    correctIdea: "Normalization requires $|\\alpha|^2+|\\beta|^2 = 1$.",
    whyCorrect: "In $0.5|0\\rangle+0.5|1\\rangle$ the two outcome probabilities add to only $0.25+0.25 = 0.5$. Dividing both coefficients by $\\sqrt{0.5}$ normalizes it, giving $1/\\sqrt2$ for each.",
    whyWrong: [
      { optionId: "a", text: "The 3-4-5 triangle in disguise: $0.36 + 0.64 = 1$, so this one is normalized." },
      { optionId: "c", text: "The $i$ changes the phase and not the magnitude: $|i/\\sqrt2|^2$ is still $1/2$, and the two halves sum to 1." },
      { optionId: "d", text: "Squares the coefficient instead of its modulus. $((1+i)/2)^2 = i/2$ looks alarming, but $|(1+i)/2|^2 = 1/2$, and the halves sum to 1." },
    ],
  },
};
