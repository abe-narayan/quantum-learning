import type { ConceptualProblem } from "@/lib/problems/types";

export const wkbAsQuantizedAdiabaticInvariant: ConceptualProblem = {
  meta: {
    slug: "wkb-as-quantized-adiabatic-invariant",
    title: "WKB Quantization as a Quantized Classical Adiabatic Invariant",
    course: "symmetry-scattering-and-semiclassical-methods",
    lesson: "quantum-mastery/symmetry-scattering-and-semiclassical-methods/capstone-symmetry-and-the-classical-limit",
    difficulty: "master",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["wkb", "adiabatic-invariance", "synthesis", "conceptual"],
    prerequisites: [
      "quantum-mastery/symmetry-scattering-and-semiclassical-methods/capstone-symmetry-and-the-classical-limit",
    ],
  },
  question: {
    type: "conceptual",
    prompt:
      "The classical action variable I=(1/2π)∮p dx is an adiabatic invariant under a slowly-varying classical Hamiltonian. Explain what WKB's quantization condition ∫p dx=(n+½)πħ, taken between the two turning points, adds on top of this classical statement, and why that specific addition is where ħ (and the quantum number n) first enters.",
    placeholder: "The classical statement alone says I stays constant. WKB adds...",
  },
  answer: {
    type: "conceptual",
    // A "continuum" must not be read as the word "continuous" in other words.
    asWritten: ["continuum"],
    requiredConceptGroups: [
      {
        phrases: ["quantiz", "discrete", "integer", "only certain", "only some", "certain values", "allowed values", "not every value", "half integer", "ladder", "in steps", "discretiz", "discretis", "lattice", "fixed chunks", "only take the values", "only (n+1/2)", "only take", "can only be", "only allows", "allows only", "permit only", "separate values", "equal (n+1/2)", "equal (n+½)"],
        missingFeedback:
          "The older theorem already says the action is preserved. Say what WKB says about which values it may take at all.",
      },
      {
        phrases: ["planck", "h bar", "action-dimensioned constant", "quantum of action", "any value", "whatever value", "be anything", "nothing fixed", "not fixed", "spacing", "spaced", "units of", "steps of", "sets the scale", "is continuous", "continuum", "hbar apart", "spacing hbar", "in units of hbar", "values is hbar", "times hbar", "chunks of hbar", "step size is where hbar", "hbar as the unit","hbar appears", "hbar sets", "any I", "any value of I", "planck sized"],
        missingFeedback:
          "You have said the values are restricted. Now say what the older statement permitted on its own, or which constant fixes the gap between neighbouring ones.",
      },
    ],
    incorrectFeedback:
      "Two statements are being run together and the answer has to pull them apart. One of them predates quantum theory entirely: it says what happens to I when the Hamiltonian is varied slowly. The other is what WKB contributes: it says which values of I are permitted at all. Say which is which, and say where a constant with the dimensions of action first enters the story.",
    partialFeedback: "Good. Now separate them explicitly: state the part that holds with no reference to quantum theory, then state exactly what WKB adds on top, and where the action-dimensioned constant appears.",
    modelAnswers: [
      "The classical statement says only that the action I is conserved under slow variation, whatever value it happens to have. WKB adds that not every value is allowed: I is quantized to the discrete set (n+1/2)hbar. That is where Planck's constant and the integer quantum number n first appear.",
      "Classically the adiabatic invariant stays constant but can be anything at all. WKB restricts it to a discrete ladder, and the scale of the rungs is hbar, so Planck's constant enters exactly as the quantization scale.",
    ],
  },
  hints: [
    { text: "The adiabatic theorem of mechanics says I does not change value as the Hamiltonian is slowly varied. Ask whether it says anything about which values I may take in the first place." },
    { text: "Rewrite WKB's condition as a statement about $I$, remembering that a full cycle covers the path between the turning points twice. What does the result say that the classical theorem does not?" },
    { text: "Look at the spacing between consecutive permitted values of I. Which constant sets it, and does that constant appear anywhere in the slow-variation theorem?" },
  ],
  solution: {
    steps: [
      { description: "Classically, $I = (1/2\\pi)$∮$p$ dx can take any real value, and adiabatic invariance says whatever value it starts with, it keeps as the Hamiltonian is slowly varied." },
      { description: "WKB's condition, $\\int p\\,dx = (n+\\tfrac12)\\pi\\hbar$, i.e. $I = (n+\\tfrac12)\\hbar$, additionally restricts which values of I are physically realizable at all: only a discrete, $\\hbar$-spaced ladder, not the full classical continuum." },
      { description: "Why $\\hbar$ appears here: the WKB wave carries the phase $\\frac{1}{\\hbar}\\int p\\,dx$, so $\\hbar$ is what turns an action into a phase. Once round the orbit that phase, less $\\pi/2$ at each of the two turning points, must be a whole number $n$ of turns for the wave to match itself: $\\frac{1}{\\hbar}\\oint p\\,dx - \\pi = 2\\pi n$, so $I = (n+\\tfrac12)\\hbar$." },
    ],
    finalAnswer:
      "The classical theorem gives conservation of I under slow variation, for any value of I. WKB adds that only the discrete values $I = (n+\\tfrac12)\\hbar$ are allowed at all, and that is exactly where Planck's constant and the quantum number $n$ first appear.",
  },
  explanation: {
    correctIdea: "WKB quantizes a structure classical mechanics already had, adiabatic invariance, and Planck's constant enters only as the quantization scale.",
  },
};
