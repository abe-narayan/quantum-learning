import type { ConceptualProblem } from "@/lib/problems/types";

export const groundStateAngularDependence: ConceptualProblem = {
  meta: {
    slug: "ground-state-angular-dependence",
    title: "Predicting Hydrogen's Ground-State Angular Shape",
    course: "angular-momentum-and-spin",
    lesson: "quantum-mechanics/angular-momentum-and-spin/capstone-from-abstract-algebra-to-the-hydrogen-atom",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["capstone", "hydrogen-preview"],
    prerequisites: ["quantum-mechanics/angular-momentum-and-spin/capstone-from-abstract-algebra-to-the-hydrogen-atom"],
  },
  question: {
    type: "conceptual",
    prompt: "Using only the general angular momentum results (no hydrogen-specific calculation), explain why hydrogen's ground state $(l = 0)$ has no angular dependence at all.",
    placeholder: "Explain in a few sentences...",
  },
  answer: {
    type: "conceptual",
    asWritten: ["phi"],
    requiredConceptGroups: [
      {
        phrases: ["y_0^0", "y00", "y_00", "y zero zero", "only one m value", "single m value", "one allowed m", "only m=0", "m=0 only", "m must be 0", "m can only be 0", "l=0 has m=0", "m must equal 0", "m equals 0", "m is 0", "m must be zero", "m is zero", "only one spherical harmonic", "only spherical harmonic", "single spherical harmonic", "angular part", "ladder", "raising", "lowering", "L+ and L-", "zero angular momentum", "zero total angular momentum", "rotating", "rotations leave", "trivial representation", "rotational scalar", "angular momentum is zero", "rotation does nothing", "not changed by rotation", "L^2 is zero", "all components of L annihilate"],
        missingFeedback:
          "Start from $l = 0$ and say what the general angular-momentum results leave available for $m$, and which single spherical harmonic that picks out.",
      },
      {
        phrases: ["constant", "no theta", "no phi", "independent of theta", "independent of angle", "independent of direction", "angle-independent", "spherically symmetric", "same in all directions", "same in every direction", "no preferred direction", "does not depend on theta", "doesn't depend on theta", "does not depend on angle", "doesn't depend on angle", "no angular", "uniform", "isotropic", "rotationally symmetric", "rotationally invariant", "spherical symmetry", "same value at every angle", "same number at every angle", "does not depend on the angles", "no dependence on the angles", "no angle dependence", "same from all", "all angles", "same from every", "from every side", "is flat", "a ball", "invariant under all rotations", "whichever way", "all directions", "every direction", "function of r alone", "depends only on r", "only depends on r", "only depend on r", "depends only on the radius", "cant vary", "cannot vary", "no bumps", "no lobes"],
        missingFeedback:
          "Say what the spherical harmonic left over looks like as you move around the sphere, and what that means for the shape of the state.",
      },
    ],
    incorrectFeedback: "Two steps are needed: which single angular function $l = 0$ leaves available, and what is special about that function's formula.",
    partialFeedback: "Now state what that formula's behavior as the angles vary implies physically.",
    modelAnswers: [
      "l=0 forces m=0, and the only spherical harmonic with l=0 is Y_0^0, which is a constant. So the angular part carries no theta or phi dependence at all and the state is spherically symmetric.",
      "For l=0 there is only one allowed m, and Y_00 is just a number. The wavefunction therefore does not depend on angle: it looks the same in every direction.",
    ],
  },
  hints: [
    { text: "How many $m$ values does $l = 0$ allow? Which spherical harmonic is left?" },
    { text: "Look up the formula for that one spherical harmonic. What is unusual about how it treats the angles?" },
    { text: "Take that angular factor and ask how the probability density changes as you move around a sphere of fixed radius." },
  ],
  solution: {
    steps: [
      { description: "$l = 0$ allows only $m = 0$, so the angular part must be $Y_{0}^{0}$." },
      { description: "$Y_{0}^{0} = 1/(2\\sqrt{\\pi})$ is a constant, independent of $\\theta$ and $\\varphi$." },
      { description: "A constant angular function means the probability density has no directional preference: it is spherically symmetric." },
    ],
    finalAnswer: "Since $l = 0$ forces the angular part to be the constant $Y_0^0$, the ground state has no angular dependence. It is spherically symmetric.",
  },
  explanation: {
    correctIdea: "This prediction requires zero hydrogen-specific calculation. It follows entirely from the general angular momentum results.",
    whyCorrect: "The Coulomb potential is central, so the wavefunction splits into $R(r)$ times a spherical harmonic. All the angle dependence is in the harmonic, and for $l = m = 0$ it is a constant.",
    whyWrong: ["Appealing to 'hydrogen is simple' without citing the $Y_{0}^{0}$ formula and its $l = 0$ origin does not demonstrate the chain of reasoning."],
  },
};
