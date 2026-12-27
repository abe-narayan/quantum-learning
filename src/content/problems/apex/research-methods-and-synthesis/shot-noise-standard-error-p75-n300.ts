import type { NumericProblem } from "@/lib/problems/types";

export const shotNoiseStandardErrorP75N300: NumericProblem = {
  meta: {
    slug: "shot-noise-standard-error-p75-n300",
    title: "Standard Error of an Estimated Probability from Shot Count",
    course: "research-methods-and-synthesis",
    lesson: "apex/research-methods-and-synthesis/reproducing-and-designing-experiments",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["shot-noise", "standard-error", "reproducibility", "statistics"],
    prerequisites: ["apex/research-methods-and-synthesis/reproducing-and-designing-experiments"],
  },
  question: {
    type: "numeric",
    prompt:
      "A circuit is run $N = 300$ times, and the target outcome's estimated probability is $p = 0.75$. Using the standard binomial-proportion standard error formula $\\mathrm{SE} = \\sqrt{p(1-p)/N}$, compute SE.",
    inputHint: "decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.025,
    tolerance: 0.001,
    incorrectFeedback:
      "$\\mathrm{SE} = \\sqrt{p(1-p)/N}$. If your answer is near 0.43, you forgot to divide by $N$ and computed the single-trial standard deviation instead. Compute $p(1-p)$ first, divide by the shot count, then take the square root.",
    nearMisses: [
      {
        value: Math.sqrt(0.75 * 0.25),
        feedback:
          "That is the single-trial standard deviation, $\\sqrt{p(1-p)}$. You forgot to divide by N before taking the square root, so the shot count never got a chance to shrink the uncertainty.",
      },
      {
        value: (0.75 * 0.25) / 300,
        tolerance: 0.00005,
        feedback: "That is the variance of the estimator, $p(1-p)/N$. A standard error is a standard deviation, so take its square root.",
      },
      {
        value: Math.sqrt((0.75 * 0.25) / Math.sqrt(300)),
        tolerance: 0.002,
        feedback: "$N$ enters inside the square root as a plain divisor, not as $\\sqrt{N}$. The familiar $1/\\sqrt{N}$ shrinkage is what comes out after the root is taken.",
      },
    ],
  },
  hints: [
    { text: "This is the formula from Reproducing and Designing Experiments: $\\mathrm{SE}(\\hat p) = \\sqrt{p(1-p)/N}$, the standard deviation of the sample-proportion estimator itself, not of a single trial." },
    { text: "Compute $p(1-p)$ first: 0.75 × 0.25 = 0.1875." },
    { text: "Divide by $N = 300$, then take the square root: $\\sqrt{0.1875/300} = \\sqrt{0.000625}$." },
  ],
  solution: {
    steps: [
      { description: "$p(1-p) = 0.75 \\times 0.25 = 0.1875$" },
      { description: "$p(1-p)/N = 0.1875 / 300 = 0.000625$" },
      { description: "$\\text{SE} = \\sqrt{0.000625} = 0.025$" },
    ],
    finalAnswer: "SE ≈ 0.025, so the reported probability is $p = 0.75\\pm  0.025$ $(1\\sigma)$.",
  },
  explanation: {
    correctIdea:
      "The standard error of an estimated probability from $N$ shots is $\\sqrt{p(1-p)/N}$, the formula Reproducing and Designing Experiments derived from the binomial distribution's variance.",
    whyCorrect:
      "$k$ successes out of $N$ independent trials is binomially distributed with variance Np(1-p); dividing by the constant $N$ to form $\\hat{p} = k/N$ scales the variance by $1/N^2$, giving $\\operatorname{Var}(\\hat{p}) = p(1-p)/N$ and hence $\\mathrm{SE}(\\hat p) = \\sqrt{p(1-p)/N}$.",
    whyWrong: [
      "Forgetting to divide by N before taking the square root gives the single-trial standard deviation, $\\sqrt{p(1-p)} \\approx 0.433$, dramatically overstating the uncertainty in the average of 300 trials.",
      "Multiplying $\\sqrt{p(1-p)}$ by $N$ or by $\\sqrt{N}$ confuses the shot count's role. It divides the variance, inside the square root; it never scales the uncertainty up.",
    ],
  },
};
