import type { ConceptualProblem } from "@/lib/problems/types";

export const whyCollapseUsesWholeProjector: ConceptualProblem = {
  meta: {
    slug: "why-collapse-uses-whole-projector",
    title: "Why Collapse Uses the Whole Projector",
    course: "operators-observables-measurement",
    lesson: "quantum-mechanics/operators-observables-measurement/the-measurement-postulate-generalized",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["measurement", "collapse", "degeneracy"],
    prerequisites: ["quantum-mechanics/operators-observables-measurement/the-measurement-postulate-generalized"],
  },
  question: {
    type: "conceptual",
    prompt:
      "In one or two sentences, explain why, for an apparatus that reads only the eigenvalue $a_i$, the post-measurement state uses the full projector $P_i|\\psi\\rangle$ rather than collapsing to one arbitrarily chosen eigenvector from the degenerate eigenspace.",
    placeholder: "Explain why the full projector is used for collapse...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["keeps only", "consistent with the outcome", "component within the eigenspace", "projects onto the eigenspace", "part of the state in the eigenspace", "stays inside the eigenspace", "part that survives", "keeps the whole eigenspace", "keeps the whole subspace", "cannot throw any of", "keep everything", "everything in that eigenspace", "whole part", "subspace", "degenerate space", "degenerate states", "which eigenvector", "which vector", "which one", "one vector", "single vector", "pick", "choose", "choosing", "singles out", "direction", "component", "arrow", "group", "mix", "amplitude", "everything compatible"],
        missingFeedback:
          "Say what the projector actually does to the state, in terms of which part of it survives.",
      },
      {
        phrases: [
          "no extra information",
          "no more information",
          "no further information",
          "doesn't discard",
          "does not discard",
          "nothing is discarded",
          "measurement only reveals the eigenvalue",
          "only the eigenvalue",
          "only reveals",
          "only tells you the eigenvalue",
          "which eigenvalue",
          "nothing more",
          "no reason to",
          "no justification",
          "arbitrary choice",
          "throw away information",
          "lose information",
          "discard information",
          "not which", "never got", "did not tell", "didnt tell", "does not tell", "doesnt tell",
          "can't tell", "cant tell", "only tells", "only learn", "only learned", "only know",
          "same reading", "depend on the basis",
          "depends on which basis", "never looked",
          "no information about", "extra information", "more than you", "never obtained", "nothing is removed",
          "destroy coherence", "made up info", "only give eigenvalue", "only says which", "only found out",
          "only find out", "only removes", "only remove", "only rules out", "only ruled out", "got ruled out",
          "excludes", "consistent with the result", "not tell which", "not distinguish", 
          "not resolve", "see the difference", "says nothing about", "tells nothing about", "nothing about which",
          "nothing in the record", "never asked", "never measured",
          "not measure", "no physical reason", "nothing should", "choice is arbitrary", "basis is arbitrary",
          "choice of basis", "any basis", "basis independent", "independent of the basis", "depend on the basis",
          "every basis",
        ],
        missingFeedback:
          "What the projector keeps is covered. The justification for keeping all of it is missing: state exactly what the apparatus reported, and check whether that report says anything at all about direction inside the subspace.",
      },
    ],
    incorrectFeedback: "Saying the projector is 'the rule' restates the postulate rather than justifying it. Ask what the apparatus actually reported, and then ask what would have to be true for you to be entitled to throw away part of the surviving state.",
    modelAnswers: [
      "The projector keeps only the component within the eigenspace consistent with the outcome, and throws away the rest. Picking one eigenvector out of that eigenspace would discard information the measurement gave you no reason to throw out.",
      "It keeps exactly the part of the state consistent with the outcome you actually saw. The measurement only tells you the eigenvalue and nothing more, so there is no reason to collapse any further than that.",
    ],
  },
  hints: [
    { text: "Write down the readout of the measurement: a single number. Now list what that number does and does not pin down about the state." },
    { text: "Two different vectors inside the same eigenspace produce that identical readout. So the readout cannot separate them." },
    { text: "Collapse is supposed to remove exactly what the result has ruled out. Ask what, in this case, has been ruled out, and let the projector be whatever survives that test." },
  ],
  solution: {
    steps: [
      { description: "A measurement giving eigenvalue $a_i$ reveals only that the state lies in $a_i$'s eigenspace, and nothing about which vector or superposition within it." },
      { description: "The projector $P_i$ keeps exactly that eigenspace's component and nothing else, so it retains all the information consistent with the observed outcome and discards none of it." },
    ],
    finalAnswer: "The projector keeps exactly the component of the state consistent with the observed outcome, since the measurement itself gives no further information about where within the eigenspace the state lies.",
  },
  explanation: {
    correctIdea: "Collapse should discard exactly the parts of the state ruled out by the outcome, and nothing more.",
    whyCorrect: "Picking a single eigenvector arbitrarily would discard real information the state carried, which this apparatus never resolved. A finer apparatus that also measured a second compatible observable would collapse to a single vector, and the projector rule would then be applied to that finer measurement.",
    whyWrong: ["Choosing 'the eigenvector with the largest coefficient', or any similar ad hoc rule, is not physically motivated and does not match how degenerate measurements behave. The correct rule is the projector."],
  },
};
