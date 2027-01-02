import type { NumericProblem } from "@/lib/problems/types";

const value = 0.5 * 0.5 * 0.5;

export const sequentialSgJointProbability: NumericProblem = {
  meta: {
    slug: "sequential-sg-joint-probability",
    title: "Joint Probability of One Z-X-Z Outcome Sequence",
    course: "angular-momentum-and-spin",
    lesson: "quantum-mechanics/angular-momentum-and-spin/the-stern-gerlach-experiment",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["stern-gerlach"],
    prerequisites: ["quantum-mechanics/angular-momentum-and-spin/the-stern-gerlach-experiment"],
  },
  question: {
    type: "numeric",
    prompt: "An unpolarized beam passes through a z-oriented Stern-Gerlach magnet, then an x-oriented one, then a second z-oriented one, with nothing else in between. What is the joint probability of the outcome sequence 'down' (z), '+' (x), 'up' (z)?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "Work one magnet at a time: what state does the atom leave it in, and what is the chance of the next result from that state? All three results must happen, so decide how their chances combine.",
    nearMisses: [
      { value: 0.25, feedback: "0.25 multiplies only two stages. Each of the three outcomes has conditional probability 1/2, so three factors of a half are needed." },
      { value: 0.5, feedback: "0.5 is one stage's probability. The joint probability of a specific three-outcome sequence multiplies all three." },
      { value: 0, feedback: "Nothing here is forbidden: the x-measurement erases the earlier z-outcome, so 'up' at the third stage is as likely as 'down'." },
    ],
  },
  hints: [
    { text: "Multiply three probabilities, one for each magnet. For the first, ask whether an unpolarized beam favors either result." },
    { text: "After the z magnet reports 'down', write that state in the x basis and apply the Born rule." },
    { text: "The x result leaves a new state with no memory of the first z result. Find the chance of 'up' from it." },
  ],
  solution: {
    steps: [{ description: "$(1/2)\\times(1/2)\\times(1/2) = 1/8$, multiplying the three conditional probabilities, as in the lesson's worked example." }],
    finalAnswer: "0.125",
  },
  explanation: {
    correctIdea: "Every specific 3-outcome sequence in this experiment has the same 1/8 probability, regardless of which specific outcomes are chosen.",
    whyCorrect: "This follows because each stage's outcome has conditional probability 1/2 given the previous one, as derived in the lesson.",
    whyWrong: ["Any answer other than 1/8 would imply some sequences are more likely than others. All 8 possible sequences are equally likely here."],
  },
};
