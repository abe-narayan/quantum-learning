import type { ConceptualProblem } from "@/lib/problems/types";

export const whyResonanceDependsOnK2L: ConceptualProblem = {
  meta: {
    slug: "why-resonance-depends-on-k2l",
    title: "What Fixes Where the Resonances Sit",
    course: "one-dimensional-systems",
    lesson: "quantum-mechanics/one-dimensional-systems/resonant-transmission-through-a-barrier",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["scattering", "barrier", "resonance"],
    prerequisites: ["quantum-mechanics/one-dimensional-systems/resonant-transmission-through-a-barrier"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Which combination of L, $E$ and $V_0$ decides whether $T = 1$? In one or two sentences, say why it is that combination and not $V_0$ or $E$ separately, connecting it to the optical thin-film 'round-trip phase' analogy.",
    placeholder: "Explain why only k₂L matters for resonance...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["sin^2(k2*L)", "only appears through this combination", "only appears through", "enters only through", "enters only as", "L enters only", "the formula only depends on the product", "only depends on the product", "only through the product", "only the product matters", "appears only as a product", "always together", "never separately", "through k2 alone", "k2 times l", "k2 multiplied by l", "product of k2 and l", "k2 and l together", "k2l", "k2 l", "k_2l", "k_2 l", "only enter through", "multiplied together", "l times root", "l times sqrt", "l*sqrt", "kl where", "l multiplied by", "wavenumber times the width", "wave number times the width", "wave number inside times", "k2 times the width", "k2 times the length", "product k2", "width times the wave", "l times square root", "l times the square root"],
        missingFeedback:
          "Look at where the barrier width appears in the transmission formula. Say whether it ever appears on its own, and what it is invariably attached to.",
      },
      {
        phrases: [
          "phase accumulated crossing the barrier",
          "accumulated phase",
          "phase accumulated",
          "phase picked up",
          "phase gained crossing",
          "phase across the barrier",
          "path length",
          "optical path",
          "interference condition",
          "standing wave",
          "half-wavelengths fit",
          "whole number of half wavelengths",
          "round trip phase",
          "phase shift across the barrier",
          "phase the wave picks up",
          "phase the wave accumulates",
          "phase gained",
          "round trip is a multiple",
          "interfere",
          "wave turns while crossing", "wiggles fit", "phase that the wave collects", "phase the wave collects", "bounces cancel", "reflections cancel", "echoes",
          "phase", "half waves", "half wavelength", "half wiggles",
        ],
        missingFeedback:
          "You have shown the formula sees only one quantity. Now say what that quantity is physically: what does a wave acquire while it traverses the barrier and returns, and what does it mean for two such traversals to line up? Optics has a familiar name for the same effect.",
      },
    ],
    incorrectFeedback: "Resonance happening at particular energies is the starting point; the question is why L and E are not independent knobs. Look at where each of them enters the transmission formula, and then ask what physical meaning the single quantity they enter as carries for a wave crossing and coming back.",
    modelAnswers: [
      "In the transmission formula L never appears on its own; it only appears through the product with k2, inside sin^2(k2*L). So whenever the product is a whole multiple of pi, T = 1 for any E and V0. Physically that product is the phase accumulated crossing the barrier once; the round trip picks up twice that, and the two boundary reflections cancel when the round-trip phase is a whole number of full turns, as in a thin optical film.",
      "L enters only as part of the product k2 times L, so only the product matters for where T = 1. That product is the optical path length in phase units, which is why the thin-film interference condition is the same condition.",
    ],
  },
  hints: [
    { text: "Write the transmission formula out and circle every place the barrier's width appears, and every place the inside wavenumber appears." },
    { text: "The width never appears without that wavenumber beside it. Take a wider barrier with a slower wave inside, chosen so their product is unchanged, and compare the two transmissions, first on a resonance and then off one. When do they agree, and what spoils it otherwise?" },
    { text: "That quantity is dimensionless, and dimensionless quantities inside a sine are angles. Say what angle a wave picks up on its way across the barrier, how the round trip relates to it, and which branch of physics calls the resulting condition by a name you have met." },
  ],
  solution: {
    steps: [
      { description: "In $T=[1+V_0^2\\sin^2(k_2L)/(4E(E-V_0))]^{-1}$, $L$ appears only inside $\\sin(k_2L)$, always multiplied by $k_2$ and never alone." },
      { description: "$k_2L$ is physically the phase a wave accumulates crossing the barrier once, which is the quantity that determines constructive or destructive interference between the two boundary reflections, just as a thin film's transparency depends on the phase accumulated crossing it rather than on its thickness and the light's wavelength separately." },
    ],
    finalAnswer: "$L$ enters the formula only through the combination $k_2L$, which is physically the phase accumulated crossing the barrier once, the same quantity that governs interference in a thin optical film.",
  },
  explanation: {
    correctIdea: "Any combination of $E$, $V_0$ and $L$ with $k_2L$ equal to a whole multiple of $\\pi$ sits exactly on resonance, $T = 1$. Off resonance, the same $k_2L$ can still give different $T$ for different $E$ and $V_0$, through the prefactor.",
    whyCorrect: "Directly readable from the formula's structure.",
    whyWrong: ["Claiming resonance depends on $V_0$ and $E$ independently, rather than only through $k_2$, contradicts the formula. $V_0$ and $E$ do appear elsewhere, in the prefactor, but the resonance condition itself involves only $k_2L$."],
  },
};
