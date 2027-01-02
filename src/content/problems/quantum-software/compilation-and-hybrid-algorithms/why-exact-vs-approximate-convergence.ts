import type { ConceptualProblem } from "@/lib/problems/types";

export const whyExactVsApproximateConvergence: ConceptualProblem = {
  meta: {
    slug: "why-exact-vs-approximate-convergence",
    title: "Why H=Z Converges Exactly but 0.6Z+0.8X Doesn't",
    course: "compilation-and-hybrid-algorithms",
    lesson: "quantum-software/compilation-and-hybrid-algorithms/variational-algorithm-implementation",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["variational-algorithms", "conceptual"],
    prerequisites: ["quantum-software/compilation-and-hybrid-algorithms/variational-algorithm-implementation"],
  },
  question: {
    type: "conceptual",
    prompt: "Explain why the single-parameter H=Z case, searched on a uniform grid over θ ∈ [0, 2π], finds exactly the true ground energy, while the two-parameter H=0.6Z+0.8X case, searched on a 15×15 uniform grid, ends about 0.04% above its true ground energy of −1.",
    placeholder: "H=Z's ground state, |1⟩, happens to land exactly on...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "theta = pi", "pi is on the grid", "pi is on a grid", "pi is one of", "pi is a grid",
          "pi is exactly on", "pi which is on", "pi gets sampled", "pi is sampled", "pi is tested",
          "tries pi", "try pi", "hits pi", "pi exactly", "pi lands", "pi falls", "first lands",
          "first answer lands", "first one lands", "first one has it", "first is on", "first one is on",
          "z optimum is exactly on", "z lands exactly", "z happens to hit", "z happens to fall",
          "includes pi", "include pi", "contains pi", "pi is a point", "on the list", "is one of them",
          "one of the points", "one of tested", "one of the tested", "is a node", "is a grid point",
          "coincides with a grid", "best angle among", "grid contains exactly",
          "contains exactly the", "belongs to the sampled",
          "hit exactly", "true value is tried",
        ],
        missingFeedback:
          "Compare the optimal parameter values with the values the search actually tries. Say what is special about the single-parameter case in that comparison.",
      },
      {
        phrases: [
          "grid resolution", "finite grid", "residual gap", "coarse", "the grid is finite",
          "between grid points", "between the points", "between the grid", "in between", "falls between",
          "not on the grid", "not on a grid", "not a grid point", "optimum is not", "never hits", "misses",
          "leftover", "does not land", "only gets close", "grid skips", "get the closest", "not fine enough",
          "not lucky", "no tested angle", "not a node", "off the grid", "lies off", "missed by",
          "grid spacing", "nearest point", "nearest grid", "nearest node", "closest point", "closest try",
          "no uniform grid", "other one does not", "not the tilted", "incommensurate", "discretisation error",
          "discretization error",
          "isnt sampled", "not tried",
        ],
        missingFeedback:
          "Now account for the other case: compare its best angles with the values the sweep tries.",
      },
    ],
    incorrectFeedback: "Both cases have to be explained, and the explanation is the same in each: a sweep only ever tries a fixed list of angles. So ask, for each Hamiltonian, where its true optimum sits relative to that list. One of them happens to sit on a value the sweep tries; the other does not. Say why that is a feature of the grid's design rather than a difference in the physics.",
    partialFeedback: "Good. Now be explicit that this is a property of the particular grid chosen, not a physics difference between the two cases.",
    modelAnswers: [
      "For H=Z the optimum is theta = pi, and that lands exactly on a tested point of the grid, so the search finds the true minimum exactly. For the two-parameter case the optimal parameters do not fall exactly on any grid point, so the best tested point leaves a small residual gap. Both face the same finite grid; the difference is alignment, not difficulty.",
      "H=Z's optimum happens to hit the grid, so nothing is left over. The other case's optimum sits between tested points, and the grid resolution is what leaves the 0.04%.",
    ],
  },
  hints: [
    { text: "H=Z's true optimum is at a very round angle. Ask whether a uniform sweep is likely to try that value." },
    { text: "H=0.6Z+0.8X's optimum needs a much less round value of θ. Ask the same question of it." },
    { text: "Both runs are limited the same way. The difference is whether the true answer happens to coincide with a sampled value, which is a matter of grid design rather than physics." },
  ],
  solution: {
    steps: [
      { description: "H=Z's true optimal parameter is exactly $\\theta = \\pi$, and any uniform grid over $[0, 2\\pi ]$ with an odd number of points contains $\\theta = \\pi$." },
      { description: "$H = 0.6Z+0.8X$'s true optimal polar angle satisfies $\\tan \\theta = -4/3$ ($\\theta \\approx 2.2143$, about $0.705\\pi$), which is an irrational multiple of $\\pi$, so no uniform grid over $[0, 2\\pi ]$ contains it at any resolution. The 15×15 grid's nearest point misses by about 0.03 rad, leaving a gap of about 0.044%." },
      { description: "Both cases are limited by the same finite grid; H=Z's exact result comes from its optimal angle landing on a grid point, not from any deeper physical difference between the two problems." },
    ],
    finalAnswer: "$H = Z$'s optimal $\\theta = \\pi$ happens to fall exactly on the grid, while $H = 0.6Z+0.8X$'s optimal parameters do not. Both face the same finite-grid limitation; they differ only in whether the grid contains the optimum.",
  },
  explanation: {
    correctIdea: "A grid search finds the exact minimum only when the optimum lies on a grid point. The two results differ because of where the grid points fall relative to each optimum.",
    whyCorrect: "Both searches are limited by the spacing of the angles they try. One target happens to be a round multiple the sweep lands on, the other is not, so the residual difference measures where the grid points sit relative to each optimum rather than any difference between the two Hamiltonians.",
    whyWrong: ["Attributing the exact-versus-approximate difference to a physical distinction between the two Hamiltonians misses that it is a grid-resolution and alignment artifact."],
  },
};
