import type { ConceptualProblem } from "@/lib/problems/types";

export const bohrRadiusAgreementMeaning: ConceptualProblem = {
  meta: {
    slug: "bohr-radius-agreement-meaning",
    title: "The Bohr Radius in the 1s Radial Distribution",
    course: "the-hydrogen-atom",
    lesson: "quantum-mechanics/the-hydrogen-atom/orbitals-and-quantum-numbers",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["orbitals", "conceptual"],
    prerequisites: ["quantum-mechanics/the-hydrogen-atom/orbitals-and-quantum-numbers"],
  },
  question: {
    type: "conceptual",
    prompt: "Scanning $r^2|R_{10}(r)|^2$ for the 1s state for its largest value gives exactly $r=1$, in units where the Bohr radius is 1. Does this mean the electron orbits at a fixed radius, as in the Bohr model? Explain what the result actually establishes.",
    placeholder: "The result establishes that... but it does not mean...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["likeliest", "most probable", "single most likely", "the peak", "peak of", "peaks at", "peak value", "argmax", "maximum of", "maximizes", "maximises", "where the density is largest", "most likely", "the mode", "highest probability", "largest probability", "most likley", "most often", "probability is highest", "most frequent", "probability is biggest", "highest chance", "more than anywhere", "thickest part", "densest", "tops out", "favourite spot", "favorite spot", "probability density has its maximum", "the maximum of"],
        missingFeedback:
          "Say precisely what quantity the function returns. It is one number extracted from a whole curve, so say which number.",
      },
      {
        phrases: ["does not mean", "no fixed orbit", "distribution", "any radius", "nonzero probability", "not a fixed orbit", "not a trajectory", "not an orbit", "spread out", "probability cloud", "closer or farther", "all distances", "other radii too", "other radii are possible", "other radii happen", "smeared", "no orbit", "no fixed path", "not the only", "can be anywhere", "could be anywhere", "can be anything", "other distances", "is a cloud", "fuzzy cloud", "sometimes closer", "sometimes further", "closer or further", "other distance", "almost anywhere", "at any r", "found at other r", "at other r","no it is just", "no it is only", "no its just", "not go round", "not circle", "not move on circle", "does not go round", "not a definite radius", "no definite radius", "not a fixed radius", "not fixed orbit", "has no trajectory", "no path", "no trajectory", "finite width", "indeterminate", "would scatter", "average is actually", "differs from the mean", "not a bohr orbit", "not the only radius", "not a fixed one"],
        missingFeedback:
          "You have said what the number is. Now answer the question that was actually asked: say what the result does not license, and what the electron's radial position is really described by.",
      },
    ],
    incorrectFeedback: "A yes or no is not enough without saying what the computed number is. The search that produced $r = 1$ maximizes something; name what it maximizes, and then say what a single argmax tells you, and fails to tell you, about a continuous random variable.",
    partialFeedback: "One side is stated. Add the other: say what the electron's chance of being found away from that radius is, and whether it is anything like zero.",
    modelAnswers: [
      "No. r=1 is the most probable radius, the peak of a continuous probability distribution over all r, not a fixed orbit. There is nonzero probability at any radius, so this does not mean the electron circles at that distance; the agreement with Bohr is a shared length scale, not evidence of orbits.",
      "It establishes where the radial density is largest, and nothing more. It does not mean there is a fixed orbit, because the distribution is spread over every radius.",
    ],
  },
  hints: [
    { text: "Look at what the calculation actually does. It searches for the radius that makes one particular quantity largest. Which quantity?" },
    { text: "That quantity is defined for every $r > 0$, not just at one value. Sketch it and mark where the answer sits on your sketch." },
    { text: "Now ask what fraction of the area under your sketch lies away from the marked point, and whether a model that puts the electron at a fixed radius could reproduce that shape." },
  ],
  solution: {
    steps: [
      { description: "The result establishes that $r = 1$ is the single most likely radius to measure, the peak of the continuous probability distribution $r^{2}|R_{10}(r)|^{2}$." },
      { description: "It does not mean the electron is confined to $r = 1$, or orbits there in any classical sense. The wavefunction has nonzero probability density at every $r > 0$." },
      { description: "The numerical agreement with the Bohr model's radius is not much of a coincidence: $a_{0}$ is the only length that can be built from $\\hbar$, $m$ and $e^{2}/4\\pi\\epsilon_{0}$, so any correct treatment lands on it up to a factor of order one. It is a shared length scale, not evidence that the Bohr model's classical-orbit picture is correct." },
    ],
    finalAnswer: "$r = 1$ is the peak of a continuous probability distribution over all $r$, not a fixed orbit. The Bohr-model agreement is a shared length scale, not a vindication of classical orbits.",
  },
  explanation: {
    correctIdea: "$r = 1$ is the most probable radius, the peak of a continuous distribution. The electron can be found at any radius, so this does not mean there is a fixed orbit.",
    whyCorrect: "An argmax locates a distribution's peak and says nothing about its width. Here the distribution has substantial weight on both sides of the peak, which is exactly what a fixed-radius orbit would forbid.",
    whyWrong: ["Concluding the Bohr model was 'basically right' ignores that quantum mechanics gives a full probability distribution, with the Bohr radius being only its single most likely value, not its only possible value."],
  },
};
