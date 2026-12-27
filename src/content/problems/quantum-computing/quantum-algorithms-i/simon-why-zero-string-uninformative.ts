import type { ConceptualProblem } from "@/lib/problems/types";

export const simonWhyZeroStringUninformative: ConceptualProblem = {
  meta: {
    slug: "simon-why-zero-string-uninformative",
    title: "What to Do With the All-Zeros Outcome in Simon's Algorithm",
    course: "quantum-algorithms-i",
    lesson: "quantum-computing/quantum-algorithms-i/simons-algorithm",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["simons-algorithm", "linear-algebra"],
    prerequisites: ["quantum-computing/quantum-algorithms-i/simons-algorithm"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Measuring $z=0\\cdots0$ (the all-zeros string) in Simon's algorithm says nothing about $s$, whatever $s$ actually is. Explain why, and say what the algorithm should do when it gets that outcome.",
    placeholder: "Think about which candidate strings this outcome rules out...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["true for every s", "holds for any s", "satisfied regardless of s", "true no matter what s is", "for any s", "for every s", "for all s", "any possible s", "every possible s", "no matter what s", "regardless of s", "whatever s is", "every candidate", "any candidate", "dot product is zero", "dot product is 0", "orthogonal to every", "orthogonal to all", "orthogonal to everything", "all s"],
        missingFeedback:
          "Work out the dot product for this particular measured string. Then say for how many of the candidate strings that equation comes out true.",
      },
      {
        phrases: ["no constraint", "trivial equation", "0 equals 0", "tells you nothing new", "trivially", "automatically satisfied", "rules nothing out", "rules none", "no information", "zero information", "carries no", "tautolog", "vacuous", "narrows nothing", "no new information", "nothing new", "uninformative", "doesn't help", "does not help", "excludes nothing", "eliminates nothing", "doesn't rule out", "does not rule out"],
        missingFeedback:
          "The equation holds for every s. Now say what that makes it worth as a statement about s.",
      },
      {
        phrases: [
          "discard it",
          "discard",
          "measure again",
          "run again",
          "run it again",
          "rerun",
          "repeat the",
          "try again",
          "doesn't narrow down",
          "does not narrow",
          "useless run",
          "throw it away",
          "doesn't count",
          "does not count",
          "wasted",
        ],
        missingFeedback:
          "Finish with what the algorithm does about such an outcome: say whether such a run advances the tally of useful equations, and what has to happen next.",
      },
    ],
    incorrectFeedback:
      "A run that 'gives $z = 0'$ is the observation, not the explanation. Substitute it into the constraint equation and evaluate the left-hand side, then ask which candidate strings that equation excludes.",
    partialFeedback:
      "What is still open is what the algorithm actually does with such a run, and how many of the useful constraints it ends up contributing.",
    modelAnswers: [
      "The dot product of the all-zeros string with any s is 0, so the equation is satisfied regardless of s. It rules nothing out, carries no information about which s you have, and the run has to be discarded and repeated.",
      "0...0 is orthogonal to every possible s, so the constraint is trivially true no matter what s is. It narrows nothing down, so you throw it away and run the circuit again.",
    ],
  },
  hints: [
    { text: "Take $z$ to be the string of zeros and compute $z\\cdot s$ with $s$ left arbitrary." },
    { text: "The answer never consults $s$ at all. So the equation this run produces places what demand on the unknown?" },
    { text: "A demand that each possible string already meets narrows the field by how much? Say what the algorithm therefore does with this run." },
  ],
  solution: {
    steps: [
      { description: "For any candidate $s$, $z\\cdot s = 0\\cdot s = 0$ when $z=0\\cdots0$, since the dot product with the zero vector is always zero." },
      { description: "The measurement outcome $z=0\\cdots0$ therefore satisfies $z\\cdot s\\equiv0\\pmod2$ for every possible nonzero $s$, not just the actual hidden one." },
      { description: "A constraint satisfied by every candidate rules none of them out, so this outcome is discarded and the circuit is run again to get a useful (nonzero) $z$." },
    ],
    finalAnswer: "$z = 0\\ldots 0$ is trivially orthogonal to every possible $s$, so it carries zero information and must be discarded.",
  },
  explanation: {
    correctIdea: "Only nonzero measured z's give a discriminating linear constraint on s; the all-zeros outcome is a mathematical tautology.",
    whyCorrect: "$z\\cdot s = 0$ holding for every candidate $s$ is what it means for a constraint to carry no information.",
    whyWrong: ["Assuming $z = 0\\ldots 0$ is simply 'a rare unlucky outcome' misses that it is no rarer than any other outcome. Each of the $2^{n-1}$ orthogonal z's, zero included, is equally likely; zero is simply the one that constrains nothing."],
  },
};
