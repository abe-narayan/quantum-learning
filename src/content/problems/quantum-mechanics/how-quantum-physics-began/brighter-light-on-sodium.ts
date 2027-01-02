import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const brighterLightOnSodium: MultipleChoiceProblem = {
  meta: {
    slug: "brighter-light-on-sodium",
    title: "Twice as Much Violet Light",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/blackbody-radiation-and-the-photoelectric-effect",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "multiple-choice",
    tags: ["photoelectric-effect"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/blackbody-radiation-and-the-photoelectric-effect"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "Violet light of one fixed frequency frees electrons from a sodium plate. The lamp is replaced by one that sends twice the power at the same frequency. What changes?",
    options: [
      { id: "a", text: "The largest kinetic energy of the electrons doubles, and the number per second stays the same." },
      { id: "b", text: "Twice as many electrons come out per second, and their largest kinetic energy stays the same." },
      { id: "c", text: "The number per second and the largest kinetic energy both grow, each by less than a factor of two." },
      { id: "d", text: "Nothing changes, because the frequency of the light is the same as before." },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "b",
    optionFeedback: {
      a: "The energy one electron can get is set by one quantum, $hf$, and the frequency has not changed. Ask what does change when the lamp sends twice the power.",
      c: "This shares the extra power between the number of electrons and their energy. But the size of one quantum is fixed by the frequency, so no electron can get more than before.",
      d: "The frequency fixes the energy of each electron, but not how many there are. Twice the power at the same frequency means twice as many quanta per second.",
    },
    defaultIncorrectFeedback: "Work out separately what happens to the size of one quantum and to the number of quanta per second.",
  },
  hints: [
    { text: "The power of the lamp is the number of quanta per second times the energy of one quantum." },
    { text: "The energy of one quantum is $hf$. Has $f$ changed?" },
    { text: "Each electron takes in one quantum. So the number of quanta decides one thing about the electrons, and the size of a quantum decides another." },
  ],
  solution: {
    steps: [
      { description: "The frequency is the same, so each quantum still has the energy $hf$, and the largest kinetic energy is unchanged.", latex: "K_{\\max} = hf - W" },
      { description: "Twice the power in quanta of the same size means twice as many quanta per second. Each has the same chance as before of freeing an electron, so twice as many electrons come out." },
    ],
    finalAnswer: "Twice as many electrons per second, with the same largest kinetic energy.",
  },
  explanation: {
    correctIdea: "Brightness sets how many electrons come out. Frequency sets how much energy each can have.",
    whyCorrect:
      "The stopping voltage measures the largest kinetic energy, and measurements show that it does not move when the light is made brighter. Only the current of electrons grows.",
    whyWrong: [
      { optionId: "a", text: "Expects a stronger wave to push each electron harder, which is the classical picture that the experiment contradicts." },
      { optionId: "c", text: "Splits the extra power between number and energy, although the size of a quantum cannot change at fixed frequency." },
      { optionId: "d", text: "Is right about the energy and overlooks the number of quanta." },
    ],
  },
};
