import type { ConceptualProblem } from "@/lib/problems/types";

export const redLampAndUltravioletLamp: ConceptualProblem = {
  meta: {
    slug: "red-lamp-and-ultraviolet-lamp",
    title: "A Strong Red Lamp and a Faint Ultraviolet One",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/blackbody-radiation-and-the-photoelectric-effect",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["photoelectric-effect", "threshold-frequency"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/blackbody-radiation-and-the-photoelectric-effect"],
  },
  question: {
    type: "conceptual",
    prompt:
      "A strong red lamp shines on a zinc plate for an hour and no electrons come out. A faint ultraviolet lamp frees some at once. Explain both results.",
    placeholder: "Explain in your own words...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "energy of each photon", "energy of one photon", "energy of a photon", "energy per photon", "photon energy", "photons energy",
          "each photon has", "each photon carries", "one photon has", "a photon has", "single photon",
          "red photon", "red photons", "uv photon", "uv photons", "ultraviolet photon", "ultraviolet photons", "violet photon",
          "energy of one quantum", "energy of each quantum", "each quantum", "one quantum", "red quantum", "red quanta", "ultraviolet quantum", "ultraviolet quanta", "uv quanta",
          "each packet", "one packet", "packets of energy", "energy packets", "packet of light", "packets of light", "red packet", "red packets", "uv packets",
          "depends on the frequency", "depends on frequency", "set by the frequency", "determined by frequency", "proportional to frequency", "proportional to the frequency",
          "energy is hf", "energy hf", "e = hf", "hf is",
        ],
        missingFeedback:
          "You have the cost of leaving the metal. Now say how light hands over its energy, and what decides how much an electron gets from red and from ultraviolet light.",
      },
      {
        phrases: [
          "work function", "threshold", "cutoff frequency", "cut off frequency",
          "enough to free", "enough to knock", "enough to eject", "enough to escape", "enough to leave", "enough to release", "enough to get out", "enough to kick", "enough to remove",
          "enough energy to free", "enough energy to knock", "enough energy to eject", "enough energy to escape", "enough energy to leave", "enough energy to release", "enough energy to get", "enough energy to kick", "enough energy to remove", "enough energy for an electron",
          "needed to free", "needed to escape", "needed to leave", "needed to remove", "needed to knock", "needed to get out", "needed to release", "needed to eject",
          "needs to leave", "needs to escape", "needs to get out", "need to escape", "need to leave", "need to get out",
          "minimum energy", "energy to escape", "cost of leaving", "4.31 ev is needed", "needs 4.31 ev", "need 4.31 ev", "needs at least 4.31 ev",
          "smaller than w", "less than w", "below w", "greater than w", "larger than w", "bigger than w", "more than w", "above w",
          "holds its electrons", "holds the electrons", "holding the electrons", "hold its electrons", "binding energy",
        ],
        missingFeedback:
          "You have the energy that one quantum of each light brings. Now compare it with what an electron must pay to leave the zinc.",
      },
    ],
    incorrectFeedback:
      "The total energy of the light does not decide this, since the red lamp sends more of it. Look at how much energy a single electron gets in one go, and at what it costs to leave the metal.",
    partialFeedback:
      "One part is there. The explanation is a comparison, so it needs two: what red and ultraviolet light each give to a single electron, and what it takes to get out of the metal.",
    modelAnswers: [
      "Each photon of red light has less energy than the work function of zinc, and an electron absorbs one photon at a time, so no electron gets out however many photons there are. An ultraviolet photon has more than the work function, so a single one is enough.",
      "Light comes in packets of energy. A red packet is too small to give an electron the energy it needs to leave, and waiting does not help. A UV packet is big enough so electrons come out right away.",
      "The photon energy depends on the frequency. Red is below the threshold frequency and ultraviolet is above it. Brightness only changes the number of photons.",
      "red photons dont have enough energy to knock an electron out of the zinc but uv photons do, even if there are only a few of them",
    ],
  },
  hints: [
    { text: "The red lamp delivers far more energy in total. So the total cannot be what matters." },
    { text: "An electron takes in one quantum of light at a time. Compare the energy of one quantum of red light with one of ultraviolet light." },
    { text: "Leaving zinc costs an electron at least 4.31 eV. A quantum of red light has less than 2 eV." },
  ],
  solution: {
    steps: [
      { description: "Light of frequency $f$ gives its energy to electrons in quanta of size $hf$, and one electron takes in one quantum.", latex: "E = hf" },
      { description: "A red quantum has less than 2 eV, and leaving zinc costs at least its work function, 4.31 eV. No electron can leave, however many quanta arrive and however long the lamp shines." },
      { description: "An ultraviolet quantum with more than 4.31 eV pays the cost by itself. Even a faint lamp sends many such quanta, and the first ones can free electrons, so there is no wait." },
    ],
    finalAnswer:
      "A red photon has less energy than the work function of zinc and an ultraviolet photon has more, so red light frees no electron at any brightness and a single ultraviolet photon can free one at once.",
  },
  explanation: {
    correctIdea: "What counts is the energy of one quantum against the work function, and not the total energy that arrives.",
    whyCorrect:
      "Brightness is the number of quanta per second. It can multiply a process that works, but it cannot make a quantum larger.",
    whyWrong: [
      "Saying that the red light has less energy is not enough, because the strong red lamp delivers more energy in total. It is each quantum that has less.",
      "Saying that the electron needs more time treats the energy as if it collected in the metal, and an hour of red light shows that it does not.",
    ],
  },
};
