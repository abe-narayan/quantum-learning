import type { NumericProblem } from "@/lib/problems/types";

export const typicalSubspaceProbabilityMass: NumericProblem = {
  meta: {
    slug: "typical-subspace-probability-mass",
    title: "How Much Probability Sits in the Typical Set?",
    course: "quantum-shannon-theory",
    lesson: "quantum-mastery/quantum-shannon-theory/entanglement-distillation-and-typical-subspaces",
    difficulty: "intermediate",
    estimatedMinutes: 8,
    problemType: "numeric",
    tags: ["typical-subspace", "binomial-distribution", "entanglement-distillation"],
    prerequisites: ["quantum-mastery/quantum-shannon-theory/entanglement-distillation-and-typical-subspaces"],
  },
  question: {
    type: "numeric",
    prompt:
      "Take $n = 4$ copies of $|\\psi\\rangle = \\sqrt{0.9}\\,|00\\rangle + \\sqrt{0.1}\\,|11\\rangle$. Writing $k$ for the number of copies landing in the $|00\\rangle$ branch, the type-class probabilities (the total probability of all strings with $k$ copies in the $|00\\rangle$ branch) are binomially weighted: $P(k) = \\binom{4}{k}\\, 0.9^k\\, 0.1^{4-k}$. Define the typical set as the integer $k$ values in the inclusive window $[np - \\sigma, np + \\sigma]$, where $\\sigma$ is one standard deviation. Compute the total probability mass in that typical set.",
    inputHint: "as a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.9477,
    tolerance: 0.002,
    incorrectFeedback:
      "First find the mean $np = 4(0.9) = 3.6$ and standard deviation $\\sqrt{np(1-p)}=\\sqrt{4\\times 0.9\\times 0.1}=0.6$, giving the typical range [3.0, 4.2], i.e. $k = 3$ and $k = 4$. Then sum $P(3)+P(4)$ using the binomial formula.",
    nearMisses: [
      { value: 1, feedback: "1 sums every k from 0 to 4, the whole distribution. The typical set keeps only the k values within one standard deviation of the mean." },
      { value: 0.6561, tolerance: 0.002, feedback: "That is $P(4)$ alone. $k = 3$ also falls inside the typical range [3.0, 4.2]." },
      { value: 0.2916, tolerance: 0.002, feedback: "That is $P(3)$ alone. $k = 4$ is also inside the typical range." },
    ],
  },
  hints: [
    { text: "Mean type: $np = 4 \\times 0.9 = 3.6$." },
    { text: "The binomial standard deviation is $\\sqrt{np(1-p)}$. Work it out, step one deviation either side of the mean, and list the integer $k$ values that land inside that window." },
    { text: "Feed each surviving k back into the binomial formula the prompt gives, and add the results. Only a couple of terms are involved, and the rest of the distribution is discarded, which is the whole content of a typical set." },
  ],
  solution: {
    steps: [
      { description: "Mean type $np = 4\\times0.9 = 3.6$; standard deviation $\\sigma=\\sqrt{np(1-p)}=\\sqrt{4\\times0.9\\times0.1}=\\sqrt{0.36}=0.6$." },
      { description: "Typical range: $[3.6-0.6,\\,3.6+0.6]=[3.0,4.2]$, which contains exactly the integers $k=3$ and $k=4$." },
      { description: "$P(3)=\\binom{4}{3}(0.9)^3(0.1)^1=4\\times0.729\\times0.1=0.2916$, and $P(4)=\\binom{4}{4}(0.9)^4=0.6561$." },
      { description: "Total typical mass: $0.2916+0.6561=0.9477$." },
    ],
    finalAnswer: "P(typical set) = 0.9477 (about 94.77% of the total probability).",
  },
  explanation: {
    correctIdea:
      "Even at $n = 4$, defining the typical set as types within one standard deviation of the mean already captures the overwhelming majority of the joint Schmidt weight. It is the same window the $n = 6$ worked example in the lesson uses.",
    whyCorrect:
      "The joint Schmidt weight of $n$ independent copies of $|\\psi\\rangle$ is exactly binomially distributed by type $k$ (number of copies in the $|00\\rangle$ branch), so the mass in the window is a plain binomial sum. The window is a by-hand stand-in: at a width of one standard deviation its mass tends to about 0.683 as $n$ grows. The law of large numbers argument behind the $2^{nH(p)}$ formula is about the wider $\\epsilon$-typical set, whose mass tends to 1.",
    whyWrong: [
      "Including all five types $k = 0$..4 in the sum gives 1 (the whole distribution), which misses the point of restricting to the typical set specifically.",
      "Using the wrong standard deviation formula (e.g. $\\sqrt{n}$ alone, ignoring $p(1-p)$) gives a typical range that doesn't match the one the lesson's own $n = 6$ example uses.",
    ],
  },
};
