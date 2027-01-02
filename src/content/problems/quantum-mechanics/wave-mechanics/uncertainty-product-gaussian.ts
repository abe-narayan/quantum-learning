import type { NumericProblem } from "@/lib/problems/types";

export const uncertaintyProductGaussian: NumericProblem = {
  meta: {
    slug: "uncertainty-product-gaussian",
    title: "The Uncertainty Product for a Gaussian Packet",
    course: "wave-mechanics",
    lesson: "quantum-mechanics/wave-mechanics/momentum-space-and-the-fourier-transform",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["fourier-transform", "uncertainty", "gaussian"],
    prerequisites: ["quantum-mechanics/wave-mechanics/momentum-space-and-the-fourier-transform"],
  },
  question: {
    type: "numeric",
    prompt: "A Gaussian wave packet at $t = 0$ has position spread $\\sigma = 2$, meaning $\\sigma$ is the standard deviation of its position probability density. Using $\\Delta k = 1/(2\\sigma)$, find the uncertainty product $\\Delta x\\,\\Delta p$ (natural units, $\\hbar = 1$).",
    inputHint: "a decimal",
  },
  answer: {
    type: "numeric",
    value: 0.5,
    tolerance: 0.001,
    incorrectFeedback: "$\\Delta x = \\sigma$, and $\\Delta p = \\Delta k = 1/(2\\sigma)$ in these units. Multiply the two together.",
    nearMisses: [
      { value: 4, feedback: "4 is $\\sigma^{2}$, using $\\sigma$ for both factors. $\\Delta p$ is inversely related to $\\sigma$, so the $\\sigma$ dependence cancels in the product." },
      { value: 0.25, feedback: "0.25 is $\\Delta p$ on its own. The product multiplies it by $\\Delta x = \\sigma = 2$." },
      { value: 1, feedback: "1 comes from taking $\\Delta k = 1/\\sigma$, which drops the 2 in $\\Delta k = 1/(2\\sigma)$. Put the 2 back before multiplying by $\\Delta x$." },
    ],
  },
  hints: [
    { text: "Two different widths are in play: the packet's own position width, and the spread of the Fourier components that build it. Write down what the prompt gives for each." },
    { text: "For a Gaussian, the position uncertainty is the width parameter itself; and with $\\hbar$ set to 1, the momentum uncertainty and the wavenumber spread are the same number." },
    { text: "Now form the product $\\Delta x\\,\\Delta p$ and simplify." },
  ],
  solution: {
    steps: [
      { description: "$\\Delta x = \\sigma = 2$." },
      { description: "$\\Delta p = \\Delta k = \\dfrac{1}{2\\sigma} = \\dfrac{1}{4} = 0.25$." },
      { description: "$\\Delta x\\,\\Delta p = 2 \\times 0.25 = 0.5$." },
    ],
    finalAnswer: "$\\Delta x\\,\\Delta p = 0.5$",
  },
  explanation: {
    correctIdea: "A Gaussian wave packet at $t = 0$, before it has spread, exactly saturates the minimum uncertainty bound $\\Delta x\\,\\Delta p = \\hbar/2$.",
    whyCorrect: "A narrower Gaussian packet needs a wider spread of wavenumbers in exactly inverse proportion, so $\\sigma$ cancels and the product is $\\hbar/2 = 0.5$ for any width.",
    whyWrong: ["Using $\\sigma$ directly as $\\Delta p$ (forgetting the inverse relationship $\\Delta k = 1/(2\\sigma)$) inflates the product well above the true minimum."],
  },
};
