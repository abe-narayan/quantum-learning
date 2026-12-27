import type { ConceptualProblem } from "@/lib/problems/types";

export const synthesisNotAStrictGeneralization: ConceptualProblem = {
  meta: {
    slug: "synthesis-not-a-strict-generalization",
    title: "Synthesis: The Result That Stands Apart",
    course: "operators-observables-measurement",
    lesson: "quantum-mechanics/operators-observables-measurement/operators-observables-measurement-challenge",
    difficulty: "advanced",
    estimatedMinutes: 7,
    problemType: "conceptual",
    tags: ["synthesis", "energy-time-uncertainty"],
    prerequisites: ["quantum-mechanics/operators-observables-measurement/operators-observables-measurement-challenge"],
  },
  question: {
    type: "conceptual",
    prompt:
      "The course challenge's recap table pairs earlier statements with this course's general versions. On the rows for spectral decomposition, complete sets and the Born rule, the earlier statement comes back from the general one when a hidden nondegeneracy assumption is put back, and the commuting row turns an earlier consequence into a two-way criterion. Which lesson's entry neither contains nor illustrates the earlier statement beside it, and why, in one sentence?",
    placeholder: "Identify the lesson and explain why it differs...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["energy-time", "energy time uncertainty", "energy and time", "time energy uncertainty"],
        missingFeedback:
          "Name the lesson. Among the rows listed, one does not sit above an earlier special case.",
      },
      {
        phrases: [
          "no earlier special case",
          "not a special case",
          "no special case",
          "not previously stated in any form",
          "not previously stated",
          "genuinely new starting point",
          "new starting point",
          "new postulate",
          "new statement",
          "not a generalization",
          "separate claim",
          "independent claim",
          "additional assumption",
          "not derived",
          "nothing to generalize",
          "no time operator",
          "time is not an operator",
          "different starting point",
          "derived from scratch",
        ],
        missingFeedback:
          "The row is named; its status is missing. Ask whether anything earlier in the course is an instance of it, and if the answer is nothing, say what that makes the result rather than a broadened version of an older one.",
      },
    ],
    incorrectFeedback: "Naming the row is not enough; the answer has to say what makes it different in kind. Every other right-hand entry either contains the earlier statement beside it or works it through. Find the row where it does neither, and say what that makes the right-hand entry.",
    modelAnswers: [
      "The Energy-Time Uncertainty Relation lesson. Every other result stayed with something already stated or proved, but this one had no earlier special case to generalize: time is not an operator, so the usual commutator route does not apply and the bound had to come from a new starting point.",
      "It is the energy-time uncertainty result. It differs in character because it was not previously stated in any form; it is a separate claim built from scratch rather than a widening of an old one.",
    ],
  },
  hints: [
    { text: "Read the recap table one row at a time and ask of each: does the right-hand entry contain the left-hand one as a case or consequence, or work it through in an example?" },
    { text: "For all but one row the answer is yes. The exception's left-hand entry is a claim about two specific quantities, and the right-hand entry is not about those quantities at all." },
    { text: "Name that row, then say what the right-hand entry has to be if nothing earlier in the course is an instance of it." },
  ],
  solution: {
    steps: [
      { description: "The Energy-Time Uncertainty Relation is the odd one out: $\\Delta x\\Delta p\\ge\\hbar/2$ (Wave Mechanics) is a specific instance of the general operator uncertainty bound, but $\\Delta E\\Delta t_A\\ge\\hbar/2$ does not generalize it. There is no time operator, so it applies the general bound to $H$ and $A$ and combines the result with Ehrenfest's theorem." },
      { description: "Every other row stays with the statement beside it: three make it correct for degeneracy, one turns a consequence into an equivalence, and one works it through in numbers. This one derives a new kind of bound from a different starting point." },
    ],
    finalAnswer: "The Energy-Time Uncertainty Relation lesson. Its entry neither contains nor illustrates the statement beside it; it derives a new kind of bound, because time is not an operator and the usual commutator route does not apply.",
  },
  explanation: {
    correctIdea: "Recognizing which results generalize an earlier statement and which are new derivations is itself a synthesis skill.",
    whyCorrect: "This matches the recap table in the course challenge lesson.",
    whyWrong: ["Picking 'Sequential Measurements' is incorrect: its entry is a worked example of the statement beside it, that incompatible observables disturb each other, not a new theoretical result."],
  },
};
