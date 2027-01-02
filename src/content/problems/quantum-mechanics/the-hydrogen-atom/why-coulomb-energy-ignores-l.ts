import type { ConceptualProblem } from "@/lib/problems/types";

export const whyCoulombEnergyIgnoresL: ConceptualProblem = {
  meta: {
    slug: "why-coulomb-energy-ignores-l",
    title: "Why Hydrogen's Energy Doesn't Depend on l",
    course: "the-hydrogen-atom",
    lesson: "quantum-mechanics/the-hydrogen-atom/hydrogen-energy-levels",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["energy-levels", "degeneracy", "conceptual"],
    prerequisites: ["quantum-mechanics/the-hydrogen-atom/hydrogen-energy-levels"],
  },
  question: {
    type: "conceptual",
    prompt: "In the lesson The Radial Equation, $l$ enters the effective potential explicitly, as a centrifugal term. Yet $E_n$ doesn't depend on $l$ at all. Both statements are true. Explain how.",
    placeholder: "Say what l changes in the radial problem, and what it leaves alone...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["changes the wavefunction", "changes the wave function", "change the effective potential", "changes the effective potential", "changes the shape", "changes the radial", "different wavefunction", "wave function depends on l", "wavefunction depends on l", "affects the effective potential", "affects the solutions", "affects the wave", "changes the states", "matters for where", "change the orbital", "changes the orbital", "changes what the wave", "shape of the radial", "radial eigenfunctions", "l does matter", "enters the operator", "different for each l", "orbit shapes are different", "changes the radial solution", "eigenfunctions depend on l", "look really different", "different eigenfunctions"],
        missingFeedback:
          "Say what $l$ does change. Look at the effective potential and at the solutions it gives.",
      },
      {
        phrases: ["specific to", "1/r", "comes out the same", "same for every l", "same for all l", "only for Coulomb", "only for the Coulomb", "exact form", "special", "accidental", "hidden symmetry", "extra degeneracy", "for coulomb", "for the coulomb", "happen to be the same", "coincidence", "inverse r", "speciality", "peculiar", "runge lenz", "so(4)", "only true for", "only because of", "happen to", "inverse square", "kepler", "not a general", "exactly compensated", "n_r+l+1", "nr + l + 1", "sum stays"],
        missingFeedback:
          "Now say what it is about this one potential that makes the energy come out independent of l, and whether the same would happen for a different central potential.",
      },
    ],
    incorrectFeedback: "$l$ does not cancel out: it changes the radial equation and its solutions. Say what it changes, then explain what is unusual about this potential that keeps the energy the same.",
    partialFeedback: "One side is covered. The answer needs two things: what $l$ does to the radial problem, and the reason the energy is unaffected for this potential when it would not be for a general central one.",
    modelAnswers: [
      "Not a contradiction. l really does change the effective potential and therefore the shape of the radial wavefunction; it just happens that for the exact 1/r Coulomb potential the resulting eigenvalue comes out the same for every l. That is special to that potential, not a general fact about central potentials.",
      "There is no contradiction here. The centrifugal term changes the wavefunction, but the Coulomb potential's exact form gives an extra degeneracy so the energy is l-independent. A generic central potential would show l dependence; the 3D harmonic oscillator is a second special case with an extra degeneracy of its own.",
    ],
  },
  hints: [
    { text: "$l$ does change the radial equation, and the solutions $R_{nl}$ really do differ from one $l$ to the next. So the first fact holds." },
    { text: "Now ask a separate question about the same equation: does the eigenvalue it returns depend on l, or only the eigenfunction? Those are different things." },
    { text: "The eigenvalue's l-independence is an accident of one potential shape. Try the same question for a spherical well of finite depth and see whether it survives." },
  ],
  solution: {
    steps: [
      { description: "No contradiction: $l$ does change $V_{\\text{eff}}(r)$, and correspondingly changes the shape of the radial wavefunction $R_{nl}(r)$. That is why 2s and 2p look different." },
      { description: "What's special is that solving the full radial ODE for the exact $1/r$ Coulomb potential happens to produce the same energy eigenvalue $E_n$ regardless of which $l$ was used to define $V_{\\text{eff}}$." },
      { description: "This is a specific, 'accidental' degeneracy of the $1/r$ potential. For a different central potential, such as a finite spherical well, the energy would depend on $l$." },
    ],
    finalAnswer: "Not a contradiction. $l$ changes the wavefunction's shape via $V_{\\text{eff}}$, but the Coulomb potential's eigenvalue comes out the same for every $l$, and that does not hold for central potentials in general.",
  },
  explanation: {
    correctIdea: "$l$ changes the effective potential and changes the shape of the radial wavefunction. For the exact $1/r$ Coulomb potential the energy still comes out the same for every allowed $l$, a degeneracy with a hidden-symmetry cause.",
    whyCorrect: "$l$ changes the radial equation and so changes the wavefunction. What is special about the $1/r$ potential is that the resulting eigenvalue comes out the same for every allowed $l$, and that degeneracy disappears the moment the potential departs from exact $1/r$.",
    whyWrong: ["Claiming l has no physical effect at all ignores that it fully determines the radial wavefunction's shape, degeneracy count, and centrifugal barrier. Only the energy eigenvalue is unaffected."],
  },
};
