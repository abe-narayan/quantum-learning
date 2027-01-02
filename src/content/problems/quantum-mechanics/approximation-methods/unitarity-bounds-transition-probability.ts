import type { ConceptualProblem } from "@/lib/problems/types";

export const unitarityBoundsTransitionProbability: ConceptualProblem = {
  meta: {
    slug: "unitarity-bounds-transition-probability",
    title: "Why the Exact Transition Probability Can Never Exceed 1",
    course: "approximation-methods",
    lesson: "quantum-mechanics/approximation-methods/time-dependent-perturbation-theory",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["time-dependent-perturbation-theory", "conceptual"],
    prerequisites: ["quantum-mechanics/approximation-methods/time-dependent-perturbation-theory"],
  },
  question: {
    type: "conceptual",
    prompt: "The exact two-level transition probability never exceeds 1, no matter how strong V is. Explain why, using the fact that time evolution is unitary.",
    placeholder: "Explain in a few sentences...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      // "unitary" does not match "unitarity", and the superscript in |c_f|² is
      // stripped rather than turned into a digit, so "|c_i|^2" never matched a
      // student who typed the squares as ². Both cost this problem its own
      // model answer. The prefix "unitar" and the ² forms cover them.
      {
        phrases: ["preserv", "conserv", "normali", "norm-preserving", "norm stays", "length stays", "norm stays 1", "total stays 1", "remains 1", "sum to 1", "sums to 1", "sum to one", "sums to one", "add to 1", "add to one", "adds to 1", "adds to one", "add up to 1", "equals 1", "equal 1", "stays one", "does not change the length", "does not change the norm", "respects that constraint", "never created", "1 in total", "unit vector", "bounded by one", "bounded by 1", "length stay", "cant pass 1", "cannot pass 1", "length 1", "length of 1", "<psi(t)|psi(t)> = 1", "isometry", "stays on the", "everything stays 1", "U†U = 1"],
        missingFeedback:
          "Name the property of time evolution the question points you at, and say what quantity that property holds fixed.",
      },
      {
        phrases: ["probabil", "unitar", "state vector", "populations", "chance", "|c_i|^2", "|c_f|^2", "|cf|^2", "|c_f|²", "coefficient", "vector length", "component", "P_f", "U|i>", "amplitude", "|c|^2", "arrow", "part along", "no single one", "|ci|^2", "by unitarity", "no probability can"],
        missingFeedback:
          "You have the property. Now write down what it forces about the two amplitudes at every instant, and say why that caps the transition probability.",
      },
    ],
    incorrectFeedback: "Saying the exact solution 'is more accurate' is about the method rather than the physics. The bound comes from a property of the evolution itself: name what that evolution does to the length of the state vector, then write the two-level consequence and read the bound off it.",
    partialFeedback: "Now say explicitly that this forces each individual probability, $P_f$ included, to lie between 0 and 1.",
    modelAnswers: [
      "Time evolution is unitary, and a unitary is norm preserving, so |c_i|^2 + |c_f|^2 = 1 at every instant. The transition probability is one of two non-negative pieces of a total that equals 1, so it can never exceed 1.",
      "Unitarity preserves the norm of the state vector, which means the two populations always sum to one. The exact evolution respects that automatically; the perturbative formula does not, which is why that one can run past 1.",
    ],
  },
  hints: [
    { text: "Whatever the coupling, the state vector's length at time t is fixed by the kind of map that produced it. Say what that length is." },
    { text: "In a two-level system the length is built from just two numbers. Write the relation those two must satisfy at every t." },
    { text: "One of the two is a squared modulus and therefore cannot be negative. Use that to put a ceiling on the other." },
  ],
  solution: {
    steps: [
      { description: "Unitary time evolution preserves the norm of the state vector: $|c_i(t)|^2+|c_f(t)|^2=1$ for all $t$, exactly as at $t = 0$." },
      { description: "Since $|c_i(t)|^2\\geq 0$ always, this forces $|c_f(t)|^2=P_f(t)\\leq 1$ at every instant. Probability can never exceed 1, by construction of the exact dynamics." },
      { description: "The first-order perturbative formula has no such built-in constraint. It is an approximation that can, and at strong coupling does, produce values that would violate this bound if taken at face value." },
    ],
    finalAnswer: "Unitarity forces $|c_i(t)|^2+|c_f(t)|^2=1$ always, so $P_f(t)=|c_f(t)|^2$ can never exceed 1. The exact evolution respects that constraint automatically (a numerical Runge-Kutta integration does so up to its step-size error); the perturbative formula does not.",
  },
  explanation: {
    correctIdea: "Unitary evolution keeps $|c_i|^2+|c_f|^2$ equal to 1, so $P_f$ cannot pass 1. The first-order formula has no such constraint, which is why it can fail at strong coupling.",
    whyCorrect: "Unitarity is a constraint on the norm, and the norm is a sum of the two squared coefficients. Fixing that sum at 1 caps each term individually, so no exact solution can push one of them past 1 however strong the coupling gets.",
    whyWrong: ["Attributing the bound to some property specific to this V or t misses that it is a general consequence of any unitary two-level evolution."],
  },
};
