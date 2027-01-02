import type { ConceptualProblem } from "@/lib/problems/types";

export const synthesisMeasurementPostulates: ConceptualProblem = {
  meta: {
    slug: "synthesis-measurement-postulates",
    title: "How the Postulates Fit Together",
    course: "mathematical-foundations",
    lesson: "quantum-mechanics/mathematical-foundations/mathematical-foundations-challenge",
    difficulty: "advanced",
    estimatedMinutes: 8,
    problemType: "conceptual",
    tags: ["synthesis", "born-rule", "hermitian-operators"],
    prerequisites: [
      "quantum-mechanics/mathematical-foundations/hermitian-operators",
      "quantum-mechanics/mathematical-foundations/probability-and-quantum-states",
    ],
  },
  question: {
    type: "conceptual",
    prompt:
      "In two or three sentences, explain how unit vectors, Hermitian operators, eigenvalues and the Born rule fit together to predict the outcome of a quantum measurement. Say what each contributes, including why the state must have length 1.",
    placeholder: "Explain how these pieces connect...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      // Each group now asks for a *relation* between the four named ideas. The
      // prompt lists all four by name, so groups that merely named them back
      // meant the question graded itself.
      {
        phrases: ["probabilities sum to 1", "probabilities add to 1", "sum to 1", "add to 1", "sum to one", "add to one", "add up to 1", "add up to one", "sums to 1", "sums to one", "total probability is 1", "normalization guarantees", "unit length guarantees", "norm 1 ensures", "normalized so that", "total probability is 100", "probabilities total 1", "they total 1", "sum is 1", "chances make 100", "total prob 1", "total probability equal one", "total probability equals one", "probability distribution", "weights total 1", "chances sum to one", "add to 100", "add up", "adds up", "sum to unity", "sum to 100", "make 100", "totals 1", "total one", "summing to 1", "all together is 1", "probabilities give one", "add to 100 percent"],
        missingFeedback:
          "One of the four ideas is what lets these numbers behave like probabilities at all. Say what unit length buys you about the numbers you end up with.",
      },
      {
        phrases: ["eigenvalues are the possible outcomes", "possible outcomes are the eigenvalues", "possible results are the eigenvalues", "real eigenvalues", "eigenvalues are real", "hermitian guarantees real", "measured value is an eigenvalue", "outcome is one of the eigenvalues", "outcomes are its eigenvalues", "outcomes are the eigenvalues", "results are the eigenvalues", "outcome is an eigenvalue", "result is an eigenvalue", "measurement returns an eigenvalue", "measurement gives an eigenvalue", "eigenvalues are the possible", "eigenvalues possible answers", "eigenvalues are what you", "eigenvalue is what you", "eigenvalue is the reading", "outcomes are eigenvalues", "measure an eigenvalue", "eigenvalues are the measured", "eigenvalues are the only answers", "eigenvalues which are the possible", "eigenvalues possible results", "gives real values", "operator lists the results", "admissible outcomes", "the only answers you can get", "eigenvalues are the outcomes", "eigenvalues are the results", "eigenvalues as results", "eigenvalues outcomes", "real results", "real outcomes"],
        missingFeedback:
          "The numbers behaving like probabilities is one link. The next is what they are attached to: what set of values can a measurement actually return, and what makes them real?",
      },
      {
        phrases: ["amplitude squared", "squared overlap", "overlap squared", "modulus squared", "squared magnitude", "magnitude squared", "square of the overlap", "squaring the overlap", "inner product squared", "squared inner product", "squared overlaps", "square of the inner product", "squared absolute value", "absolute value squared", "squared amplitude", "norm squared", "square of the dot product", "dot product squared", "squares the amplitude", "squaring the amplitude", "square the amplitude", "square the coefficient", "coefficient squared", "coefficient and square it", "inner product|^2", "|<e|psi>|^2", "square how much", "mod squared", "born weights", "psi>|^2", "state>|^2", "square the overlap", "square the component", "components squared", "coefficients squared", "squared coefficient", "overlap is squared", "|c_i|^2"],
        missingFeedback:
          "You have the possible results and you have said the total comes to one. Now supply the rule that assigns a number to each result: say exactly what you compute from the state and the eigenvector.",
      },
    ],
    incorrectFeedback:
      "A complete answer connects every link of the chain with the objects named, not only one link and not only a story in words. These have to appear and be connected: what kind of vector a state is, what kind of operator an observable is, what that operator's spectrum supplies, and the arithmetic that turns an overlap into a number between 0 and 1.",
    partialFeedback: "At least one link is still missing. Check each in turn: the condition on the state vector's length, the property of the operator that makes its spectrum physically meaningful, and the arithmetic that converts an overlap into a probability.",
    modelAnswers: [
      "The state is a unit vector, so its squared overlaps with an orthonormal basis add to 1 and can be read as probabilities. The observable is Hermitian, so its eigenvalues are real and the possible outcomes are the eigenvalues. The Born rule ties the two together: the probability of each outcome is the squared overlap of the state with that eigenvector.",
      "Normalization guarantees the probabilities sum to 1. The possible outcomes are the eigenvalues of the observable, and Hermiticity guarantees they are real. The Born rule then says how likely each one is, by taking the squared inner product with the corresponding eigenvector.",
    ],
  },
  hints: [
    { text: "Start with the object: what kind of mathematical thing is a state, and what one condition does it have to satisfy?" },
    { text: "Now the observable. What kind of operator is it, and why does that kind guarantee its measurable values are real numbers?" },
    { text: "Finish with the arithmetic: given the state and one of the operator's eigenvectors, what do you compute, and what does the answer mean?" },
  ],
  solution: {
    steps: [
      { description: "A physical state is a normalized (unit-norm) vector $|\\psi\\rangle$ in a Hilbert space." },
      { description: "An observable is a Hermitian operator $A$; its eigenvalues (guaranteed real) are the only possible measurement outcomes, and its eigenvectors are the corresponding definite states." },
      { description: "The Born rule gives the probability of each outcome as the squared overlap between the state and that outcome's eigenvector.", latex: "P(\\lambda_i) = |\\langle e_i|\\psi\\rangle|^2" },
    ],
    finalAnswer:
      "The state is a unit vector, so its squared overlaps add to 1 and can serve as probabilities. The observable is Hermitian, so its eigenvalues are real and are exactly the possible outcomes. The Born rule pairs the two up: the squared overlap with each eigenvector is the probability of measuring that eigenvalue.",
  },
  explanation: {
    correctIdea: "A measurement prediction is one chain: state, observable's eigenbasis, overlaps, squared, probabilities.",
    whyCorrect: "Each piece was either postulated or derived, as marked in the lessons this capstone reviews: the unit length of the state and the Born rule are postulated, while real eigenvalues follow from Hermiticity and probabilities that sum to 1 follow from unit length and completeness.",
    whyWrong: ["Leaving out normalization, real eigenvalues, or the squaring step each break a link in the chain that makes the whole prediction self-consistent."],
  },
};
