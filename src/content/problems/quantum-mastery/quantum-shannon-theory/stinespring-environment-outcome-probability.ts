import type { NumericProblem } from "@/lib/problems/types";

export const stinespringEnvironmentOutcomeProbability: NumericProblem = {
  meta: {
    slug: "stinespring-environment-outcome-probability",
    title: "Probability the Environment Learns a Decay Occurred",
    course: "quantum-shannon-theory",
    lesson: "quantum-mastery/quantum-shannon-theory/stinespring-dilation-and-channel-purification",
    difficulty: "intermediate",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["stinespring-dilation", "amplitude-damping", "kraus-operators"],
    prerequisites: ["quantum-mastery/quantum-shannon-theory/stinespring-dilation-and-channel-purification"],
  },
  question: {
    type: "numeric",
    prompt:
      "In the amplitude-damping Stinespring dilation with $\\gamma=0.4$, the system starts in $\\rho=|+\\rangle\\langle +| = \\begin{pmatrix}0.5&0.5\\\\0.5&0.5\\end{pmatrix}$ and the environment starts in $|0\\rangle$. After the joint unitary U acts, what is the probability the environment is found in state $|1\\rangle$ (i.e. $\\mathrm{Tr}[K_1\\rho K_1^\\dagger]$, with $K_1$ the Kraus operator for the decay from $|1\\rangle$ to $|0\\rangle$)?",
    inputHint: "as a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.2,
    tolerance: 0.001,
    incorrectFeedback:
      "$K_1 = \\begin{pmatrix}0&\\sqrt{\\gamma}\\\\0&0\\end{pmatrix}$, so $K_1\\rho K_1^\\dagger$ has a single nonzero entry, $\\gamma\\,\\rho_{11}$, in its (0,0) position. Its trace is therefore just $\\gamma\\,\\rho_{11}$, where $\\rho_{11}$ is the population of $|1\\rangle$ in the matrix in the prompt.",
    nearMisses: [
      { value: 0.4, feedback: "0.4 is $\\gamma$, the decay probability for a fully excited qubit. This state is only partly excited, so $\\gamma$ has to be weighted by the population of $|1\\rangle$." },
      { value: Math.sqrt(0.4) * 0.5, tolerance: 0.002, feedback: "$K_1$ carries $\\sqrt{\\gamma}$, but the probability is quadratic in the Kraus operator, so $\\gamma$ itself appears in the trace." },
      { value: 0.8, feedback: "0.8 is the probability that the environment stays in $|0\\rangle$ and no decay is recorded. The question asks for the other branch, in which a decay did occur." },
    ],
  },
  hints: [
    { text: "Tracing out the system and restricting the environment to outcome i gives $\\mathrm{Tr}[K_i\\rho K_i^\\dagger]$, the probability that branch occurred." },
    { text: "For amplitude damping, $K_1 = \\begin{pmatrix}0&\\sqrt{\\gamma}\\\\0&0\\end{pmatrix}$." },
    { text: "Compute $K_1\\rho K_1^\\dagger$ directly: only the (0,0) entry survives, equal to $\\gamma\\,\\rho_{11}$." },
  ],
  solution: {
    steps: [
      { description: "The Kraus operator for the decay branch is $K_1=\\begin{pmatrix}0&\\sqrt\\gamma\\\\0&0\\end{pmatrix}$." },
      { description: "Multiplying out, $K_1\\rho K_1^\\dagger$ has a single nonzero entry: $(K_1\\rho K_1^\\dagger)_{00} = \\gamma\\,\\rho_{11}$." },
      { description: "For $\\rho=|+\\rangle\\langle+|$, $\\rho_{11}=0.5$, so the probability is $\\text{Tr}[K_1\\rho K_1^\\dagger] = 0.4\\times0.5 = 0.2$." },
    ],
    finalAnswer: "Probability the environment reads $|1\\rangle$ is 0.2.",
  },
  explanation: {
    correctIdea:
      "The Stinespring dilation makes precise which physical quantity each Kraus term corresponds to: $\\mathrm{Tr}[K_i\\rho K_i^\\dagger]$ is exactly the probability the environment is found in branch i after the joint unitary acts, the 'environment learns which error occurred' idea that underlies error correction.",
    whyCorrect:
      "This follows directly from tracing the joint output state onto the environment's $|1\\rangle$ outcome instead of tracing it away entirely: $\\langle 1|_E\\, \\big(U(\\rho\\otimes|0\\rangle\\langle 0|_E)U^\\dagger\\big)\\, |1\\rangle_E = K_1\\rho K_1^\\dagger$, whose trace over the system is the marginal probability of that outcome.",
    whyWrong: [
      "Using $\\rho_{00}$ instead of $\\rho_{11}$ swaps which population is at risk of decaying. $K_1$ has support only on the $|1\\rangle$ subspace of the system, since only an excited qubit can decay.",
      "Putting $\\sqrt{\\gamma}$ where $\\gamma$ belongs overcounts the probability, since the Kraus operator carries $\\sqrt{\\gamma}$ but the probability is quadratic in it.",
    ],
  },
};
