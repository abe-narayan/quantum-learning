import type { ConceptualProblem } from "@/lib/problems/types";

export const synthesisNotAStrictGeneralization: ConceptualProblem = {
  meta: {
    slug: "synthesis-not-a-strict-generalization",
    title: "The Result That Stands Apart",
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
      "The course challenge sets earlier statements beside this course's versions: $A=\\sum_i\\lambda_i|e_i\\rangle\\langle e_i|$ beside $A=\\sum_i\\lambda_iP_i$; one observable's eigenvalue as a state label beside a complete set of commuting observables; $P(a_i)=|c_i|^2$ beside $P(a_i)=\\langle\\psi|P_i|\\psi\\rangle$; \"$[A,B]=0$ removes the uncertainty tradeoff\" beside \"$[A,B]=0$ exactly when there is a shared eigenbasis\"; \"incompatible observables disturb each other\" beside a worked $Z\\to X\\to Z$ sequence; and $\\Delta x\\,\\Delta p\\ge\\hbar/2$ beside $\\Delta E\\,\\Delta t_A\\ge\\hbar/2$. In which pair does the right-hand entry neither contain the left-hand one nor work it through, and why, in one sentence?",
    placeholder: "Name the pair and explain why it differs...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["energy-time", "energy time", "energy and time", "time energy", "delta e delta t", "de dt", "delta t pair", "last pair", "last row", "last one", "mandelstam"],
        missingFeedback:
          "Name the pair. Among those listed, one right-hand entry has no earlier special case beside it.",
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
          "time isnt",
          "not an operator",
          "not an observable",
          "isnt an operator",
          "isnt an observable",
          "derived differently",
          "different kind",
          "not a generalisation",
          "isnt a generalization",
          "isnt a special case",
          "can not get one",
          "cant get one",
          "new thing",
          "separate result",
          "own argument",
          "time is a parameter", "is a parameter", "says nothing about x", "not among its instances", "not a version of", "different meaning", "different derivation",
          "not a bigger version", "different sort", "different statement", "does not include", "doesnt include", "not obtained from", "time is just", "separate statement", "parallel result",
          "isnt the uncertainty", "its a timescale",
        ],
        missingFeedback:
          "The pair is named; its status is missing. Ask whether anything earlier in the course is an instance of it, and if the answer is nothing, say what that makes the result rather than a broadened version of an older one.",
      },
    ],
    incorrectFeedback: "Naming the pair is not enough; the answer has to say what makes it different in kind. Every other right-hand entry either contains the earlier statement beside it or works it through. Find the pair where it does neither, and say what that makes the right-hand entry.",
    modelAnswers: [
      "The Energy-Time Uncertainty Relation lesson. Every other result stayed with something already stated or proved, but this one had no earlier special case to generalize: time is not an operator, so the usual commutator route does not apply and the bound had to come from a new starting point.",
      "It is the energy-time uncertainty result. It differs in character because it was not previously stated in any form; it is a separate claim built from scratch rather than a widening of an old one.",
    ],
  },
  hints: [
    { text: "Take the pairs one at a time and ask of each: does the right-hand entry contain the left-hand one as a case or consequence, or work it through in an example?" },
    { text: "For all but one pair the answer is yes. The exception's left-hand entry is a claim about two specific quantities, and the right-hand entry is not about those quantities at all." },
    { text: "Name that pair, then say what the right-hand entry has to be if nothing earlier in the course is an instance of it." },
  ],
  solution: {
    steps: [
      { description: "The Energy-Time Uncertainty Relation is the odd one out: $\\Delta x\\Delta p\\ge\\hbar/2$ (Wave Mechanics) is a specific instance of the general operator uncertainty bound, but $\\Delta E\\Delta t_A\\ge\\hbar/2$ does not generalize it. There is no time operator, so it applies the general bound to $H$ and $A$ and combines the result with Ehrenfest's theorem." },
      { description: "Every other pair stays with its left-hand statement: three make it correct for degeneracy, one turns a consequence into an equivalence, and one works it through in numbers. This one derives a new kind of bound from a different starting point." },
    ],
    finalAnswer: "The Energy-Time Uncertainty Relation lesson. Its entry neither contains nor illustrates the statement beside it; it derives a new kind of bound, because time is not an operator and the usual commutator route does not apply.",
  },
  explanation: {
    correctIdea: "The energy-time bound is not a broader form of $\\Delta x\\,\\Delta p\\ge\\hbar/2$. Time is not an operator, so the bound comes from how fast an expectation value changes.",
    whyCorrect: "This matches the recap table in the course challenge lesson.",
    whyWrong: ["Picking the $Z\\to X\\to Z$ pair is incorrect: its right-hand entry is a worked example of the statement beside it, that incompatible observables disturb each other, not a new theoretical result."],
  },
};
