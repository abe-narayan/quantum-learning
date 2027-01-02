import type { ConceptualProblem } from "@/lib/problems/types";

export const synthesisContinuumVsFiniteMapping: ConceptualProblem = {
  meta: {
    slug: "synthesis-continuum-vs-finite-mapping",
    title: "What Is New About Continuous Position",
    course: "wave-mechanics",
    lesson: "quantum-mechanics/wave-mechanics/wave-mechanics-challenge",
    difficulty: "intermediate",
    estimatedMinutes: 7,
    problemType: "conceptual",
    tags: ["synthesis", "postulates"],
    prerequisites: ["quantum-mechanics/wave-mechanics/wave-mechanics-challenge"],
  },
  question: {
    type: "conceptual",
    prompt:
      "A finite-dimensional system with a fixed Hamiltonian evolves by a matrix exponential. For a particle on a line in a general potential, what did this course do instead to find how the state evolves, why was that needed, and did it change any postulate of quantum mechanics? Two or three sentences.",
    placeholder: "Identify what is new in this course...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["numerical", "no closed form", "cannot generally solve exactly", "numerical time evolution", "split-operator", "FFT", "not have closed form", "cannot be solved exactly", "computer", "simulation", "simulated", "time-stepping", "time steps", "step by step", "numerics", "split step", "split the step", "trotter", "fourier", "on a grid", "discretiz", "approximat", "no analytic", "not have analytical", "no exact solution", "no formula"],
        missingFeedback:
          "Name the new ingredient concretely. It is a tool rather than a principle, and the reason it was needed is a fact about continuous systems.",
      },
      {
        phrases: ["not new physics", "same postulates", "not a new postulate", "representation, not content", "no new postulate", "no new physics", "postulates are unchanged", "postulates unchanged", "same physics", "same four postulates", "did not change any postulate", "did not change the postulates", "no, no postulate changed", "none of the postulates changed", "postulates did not change", "postulates do not change", "stay the same", "nothing changed in the postulates", "nothing new", "rules did not change", "didnt change", "laws are exactly the old", "same schrodinger equation", "postulates stayed", "postulates are the same", "postulates are untouched", "same laws", "same rules", "no postulate was changed", "no axiom changed", "no new rules", "not add or modify", "not modify any", "not change any postulate", "not foundational", "carried over", "no new axiom"],
        missingFeedback:
          "You have named the new ingredient. Now be explicit about what was not new: say what happened to the underlying postulates.",
      },
    ],
    incorrectFeedback: "The wavefunction, the position operator and the momentum operator are each a choice of basis, not something the earlier postulates could not already express. Ask instead what you could do in a finite-dimensional space that stops working once the space is continuous.",
    partialFeedback: "One half. The other half is a claim about status: does this course add a rule to the theory, or only a way of computing with rules that were already there?",
    modelAnswers: [
      "The new ingredient is numerical: a time-evolution method, split-operator with an FFT, needed because continuous-position systems generally have no closed form. It is not new physics and not a new postulate; the same postulates apply, in a representation you have to compute in.",
      "Nothing new was added to the physics. What was needed was numerical machinery, since you cannot generally solve exactly in this setting. The postulates are the same postulates as before; only the representation changed.",
    ],
  },
  hints: [
    { text: "Go back to the postulate list from The Postulates of Quantum Mechanics: state, observable, measurement, evolution. The Born rule now has to speak of a density. Does that, or anything else here, add a new physical rule, or only restate an old one for a continuum?" },
    { text: "The physics is unchanged. So look elsewhere: what did you actually do all course that you never had to do in a finite-dimensional space?" },
    { text: "For an arbitrary potential you had to march the state forward on a grid, step by step, instead of writing its eigenstates down. Give that machinery a name, and then ask whether inventing it changed any physical rule." },
  ],
  solution: {
    steps: [
      { description: "Finite-dimensional (e.g. 2-level) systems often admit closed-form time evolution via a matrix exponential; general continuous-position potentials generally do not." },
      { description: "This forced building a numerical method (the FFT-based split-operator method): new machinery, not a new physical postulate." },
    ],
    finalAnswer: "The new ingredient is numerical: a time-evolution method, needed because continuous-position systems generally lack closed-form solutions. It is not a new physical postulate.",
  },
  explanation: {
    correctIdea: "The postulates are the same as in From Classical to Quantum. What is new, for a general potential, is numerical time evolution.",
    whyCorrect: "The Schrödinger equation still generates the evolution. A general potential usually has no closed-form solution, so the state is computed step by step.",
    whyWrong: ["Claiming 'the Schrodinger equation is new' misses that it was derived (not postulated) directly from the same time-evolution axiom as the matrix version in From Classical to Quantum."],
  },
};
