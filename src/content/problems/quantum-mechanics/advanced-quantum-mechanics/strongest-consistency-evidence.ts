import type { ConceptualProblem } from "@/lib/problems/types";

export const strongestConsistencyEvidence: ConceptualProblem = {
  meta: {
    slug: "strongest-consistency-evidence",
    title: "Testing the Path Sum Against the Exact Propagator",
    course: "advanced-quantum-mechanics",
    lesson: "quantum-mechanics/advanced-quantum-mechanics/capstone-operators-and-paths",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["capstone", "conceptual"],
    prerequisites: ["quantum-mechanics/advanced-quantum-mechanics/capstone-operators-and-paths"],
  },
  question: {
    type: "conceptual",
    prompt: "For a free particle in Euclidean time, a path sum with one intermediate point is compared with the exact propagator. Which identity does this test, and how closely should the two sides agree on a fine grid?",
    placeholder: "Name the identity and say how closely the two sides agree.",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["chapman-kolmogorov", "two-slice", "discretized", "composition", "semigroup", "semi-group", "convolution identity", "convolution property", "compose into", "kolmogorov", "chapman", "two steps", "two hops", "one long propagation", "in one go", "going straight", "over all middles", "the middle", "split the time", "K(t)K(s)"],
        missingFeedback:
          "Name the identity. It says that propagating in one step or in two shorter steps must give the same answer.",
      },
      {
        phrases: ["machine precision", "machine epsilon", "rounding", "round-off", "roundoff", "floating point", "floating-point", "10^-15", "10^{-15}", "1e-15", "fifteen digits", "15 digits", "agree exactly", "exactly equal", "rounding error", "up to rounding", "round off", "essentially exact", "basically exact", "exact up to", "exact to rounding", "decimal places", "almost exactly", "computer precision", "basically perfectly", "double precision level", "double-precision level", "computer rounding", "last digit", "15 digit", "1e-12", "1e-13", "1e-14", "1e-16", "10^-12", "10^-13", "10^-14", "10^-16", "10^{-12}", "10^{-13}", "10^{-14}", "10^{-16}", "at double precision", "to double precision", "within double precision", "essentially identical", "apart from numerical error", "up to numerical error", "within numerical error"],
        missingFeedback:
          "Say how well the two sides agree. The identity is exact, so ask what is left over on a fine grid.",
      },
    ],
    incorrectFeedback: "Two things are asked for: the name of the identity that joins two short propagations into one long one, and how large a difference between the two sides you expect.",
    partialFeedback: "One half is there. Give both the name of the identity and how closely the two sides agree.",
    modelAnswers: [
      "The Chapman-Kolmogorov composition law check: the discretized two-slice path sum against the exact Euclidean propagator, which matched to about 10^-15 relative error, essentially machine precision.",
      "The two-slice discretized path integral reproducing the exact propagator, with agreement at the level of machine precision. That is the composition law test.",
    ],
  },
  hints: [
    { text: "One side computes a single quantity in one step. The other splits the time interval and integrates over where the particle is in between." },
    { text: "The identity that says these two routes must agree is met first for random walks and diffusion, where a Euclidean propagator plays the part of a transition probability. Recall the name it has there." },
    { text: "For Gaussians the identity is exact. Ask what kind of error a fine grid in double precision still leaves." },
  ],
  solution: {
    steps: [
      { description: "The Chapman-Kolmogorov composition law check: splitting the Euclidean propagator's time interval into two halves and numerically integrating over every intermediate position." },
      { description: "This discretized 'sum over two-segment paths' was compared directly against the exact closed-form propagator." },
      { description: "The two matched to a relative error of roughly $10^{-15}$ (machine precision) across every tested $(x_f,x_i,\\tau)$." },
    ],
    finalAnswer: "The discretized two-slice path sum vs. the exact Euclidean propagator, matching to ~$10^{-15}$ relative error (Chapman-Kolmogorov composition law).",
  },
  explanation: {
    correctIdea: "The discretized two-slice sum agrees with the exact propagator to machine precision. It is one case, a free particle in Euclidean time, where the composition law is an exact Gaussian identity, and it does not test an interacting potential in real time.",
    whyCorrect: "A convolution of two Gaussians is again a Gaussian, so the two sides are equal and a fine grid differs from the exact value only by rounding, about $10^{-15}$.",
    whyWrong: ["Results about decoherence do not address whether the path-integral and operator formulations agree."],
  },
};
