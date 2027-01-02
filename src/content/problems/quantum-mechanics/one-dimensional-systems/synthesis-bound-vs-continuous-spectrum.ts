import type { ConceptualProblem } from "@/lib/problems/types";

export const synthesisBoundVsContinuousSpectrum: ConceptualProblem = {
  meta: {
    slug: "synthesis-bound-vs-continuous-spectrum",
    title: "Bound vs. Continuous Spectra",
    course: "one-dimensional-systems",
    lesson: "quantum-mechanics/one-dimensional-systems/one-dimensional-systems-challenge",
    difficulty: "advanced",
    estimatedMinutes: 7,
    problemType: "conceptual",
    tags: ["synthesis", "bound-states", "scattering"],
    prerequisites: ["quantum-mechanics/one-dimensional-systems/one-dimensional-systems-challenge"],
  },
  question: {
    type: "conceptual",
    prompt:
      "In two or three sentences, explain the general distinction between a bound-state system's discrete spectrum and a scattering system's continuous one, using at least two specific examples from One-Dimensional Systems and Wave Mechanics.",
    placeholder: "Explain the discrete vs. continuous spectrum distinction...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      // The second group's three phrases were all long word-for-word strings
      // that even this problem's own model answer failed to reproduce ("any
      // energy above threshold" is not "any energy works"), so a correct answer
      // could not pass. Shorter phrases carry the same idea.
      {
        phrases: ["decay on both sides", "decay on both", "confined", "normalizable requires specific energies", "only discrete energies", "discrete energies", "go to zero far", "goes to zero", "vanish at infinity", "decay to zero", "decay outside", "die off", "quantized energ", "quantised energ", "quantized levels", "so quantized", "confinement quantiz", "only certain energies", "certain energies", "certain e", "specific energies", "discrete levels", "trapped", "steps of energy", "wave has to fit", "only some energies", "only special energies", "certain values", "discrete values", "die out", "fade away", "fades away", "special energies", "zero far away"],
        missingFeedback:
          "Take the bound case first. Say what the wavefunction has to do far away on either side, and what that requirement does to the allowed energies.",
      },
      {
        phrases: ["any energy", "any e above", "continuum", "continuous spectrum", "oscillatory on both sides", "propagating on both sides", "oscillating on at least one side", "oscillate on at least one side","not quantized", "no quantization", "above threshold", "every energy", "all energies", "continuous range of energies", "energy is continuous", "continous", "energy can be anything", "e can be anything", "all e", "any e works", "so any e", "whatever value", "nothing forces special", "any value", "whatever energy", "every e", "all values", "energy is free", "allows all", "not restricted", "unrestricted", "energies all work", "can be any value", "any positive value"],
        missingFeedback:
          "You have the bound case. Now say what a scattering solution does far away instead, and which energies are permitted once that is all you demand.",
      },
    ],
    incorrectFeedback: "A common first answer describes what the two kinds of state look like without saying what forces the difference. The mechanism is a boundary condition: ask which systems require the solution to die away far from the potential, what that requirement costs, and which systems impose no such demand. Then name a system of each kind from One-Dimensional Systems and from Wave Mechanics.",
    partialFeedback: "Give at least one concrete example from each category.",
    modelAnswers: [
      "A bound state has to decay on both sides, and that can only be arranged at discrete energies, which is why the finite well has a countable ladder of levels. A scattering state may keep oscillating on at least one side, so no energy is singled out and the step and the barrier give a continuous spectrum.",
      "Confinement forces decay on both sides, which only works for discrete energies; the finite square well shows this. Above the step or barrier height the solutions are propagating on both sides and there is no quantization at all, so you get a continuum.",
    ],
  },
  hints: [
    { text: "Sort the states you have met into two piles by asking one question of each: must the solution die away far from the potential, or is it allowed to keep oscillating out to infinity?" },
    { text: "Take a state from the first pile and pick a value of E slightly off one of its allowed ones. What goes wrong with the solution far from the potential?" },
    { text: "Now do the same for a scattering state: nudge E and see whether anything at all breaks. The contrast between the two outcomes is the whole distinction." },
  ],
  solution: {
    steps: [
      { description: "Bound states (infinite well, harmonic oscillator, finite well) require the wavefunction to vanish or decay on both outer sides, a restrictive condition satisfiable only at specific, discrete energies." },
      { description: "Scattering states (step, barrier) keep oscillating far away on at least one side, so nothing forces discreteness. Every energy above the lowest value the potential takes far away is allowed. For the barrier that is every $E>0$, tunneling energies included. For the upward step it is also every $E>0$; below $V_0$ only the left side oscillates." },
    ],
    finalAnswer: "Bound states require decay on both outer sides, satisfiable only at discrete energies; scattering states keep oscillating on at least one side, giving a continuous spectrum. The finite well's levels below zero illustrate the first case, the step and barrier the second.",
  },
  explanation: {
    correctIdea: "This bound/continuous distinction is a completely general feature of 1D quantum mechanics, not specific to any one potential.",
    whyCorrect: "Every state met in both courses is one kind or the other, although a single potential, such as the finite well, can have both kinds.",
    whyWrong: ["Claiming all quantum systems have discrete spectra ignores half of what this course covered. Scattering states are just as legitimate, and their continuous spectrum is not a special case or an approximation."],
  },
};
