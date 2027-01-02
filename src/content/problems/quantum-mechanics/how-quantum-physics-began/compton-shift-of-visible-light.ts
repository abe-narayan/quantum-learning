import type { ConceptualProblem } from "@/lib/problems/types";

export const comptonShiftOfVisibleLight: ConceptualProblem = {
  meta: {
    slug: "compton-shift-of-visible-light",
    title: "Why Scattered Lamplight Keeps Its Color",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/photons-and-compton-scattering",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["compton-scattering"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/photons-and-compton-scattering"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Compton's formula holds for light of any color, not only for X-rays. Yet nobody sees blue light from a lamp change its color when electrons scatter it. Use the formula to explain why.",
    placeholder: "Explain in your own words...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "picometers", "picometres", "few pm", "couple of pm", "trillionths of a meter", "trillionths of a metre",
          "2.4pm", "2.43pm", "4.85pm", "2.4 pm", "2.43 pm", "2.426 pm", "4.85 pm", "4.9 pm", "5 pm",
          "at most two compton wavelengths",
          "shift is the same", "same shift", "increase is the same", "same increase", "change is the same", "same change", "shifts by the same amount", "changes by the same amount", "same size",
          "shift is fixed", "change is fixed", "fixed amount", "fixed number", "independent of the wavelength", "not depend on the wavelength",
          "tiny compared", "small compared", "nothing compared", "negligible compared", "tiny relative", "small relative", "tiny next to", "small next to", "nothing next to",
          "tiny percentage", "small percentage", "percentage change is",
          "shift does not depend", "increase does not depend", "change does not depend", "depends only on the angle", "only depends on the angle", "depends on only the angle",
        ],
        missingFeedback:
          "You have compared with the wavelength of visible light. Now say what the formula gives for the change itself.",
      },
      {
        phrases: [
          "wavelength of visible light is", "visible light has a wavelength", "visible light has a much", "visible light has a long", "visible wavelength", "wavelength of blue light", "blue light has a wavelength", "blue light has a much", "blue light has a long", "blue wavelength", "wavelength of light is",
          "hundreds of nanometers", "hundreds of nanometres", "hundreds of nm", "400nm", "450nm", "500nm", "400 nanomet", "450 nanomet", "470 nanomet", "500 nanomet", "450000", "450 000", "400 nm", "450 nm", "470 nm", "500 nm",
          "compared to the wavelength", "compared with the wavelength", "relative to the wavelength", "compared to its wavelength", "compared with its wavelength", "relative to its wavelength",
          "fraction of the wavelength", "fraction of its wavelength", "part of the wavelength", "part of its wavelength", "percent of the wavelength", "percent of its wavelength",
          "much longer wavelength", "long wavelength", "longer wavelength than x rays", "wavelength is much longer", "wavelength is so much", "wavelength is thousands", "wavelength is huge", "big wavelength", "large wavelength", "times longer", "blue light is long", "how long the wave", "percent of 450", "% of 450", "times larger than the shift", "times bigger than the shift",
          "fraction of a percent", "thousandth of a percent", "hundred thousand times", "100 000 times", "100000 times",
        ],
        missingFeedback:
          "You have the size of the change. Now say what you have to compare it with to know whether anybody could see it.",
      },
    ],
    asWritten: ["big"],
    incorrectFeedback:
      "Work with two lengths: the change that the formula gives, and the length it is added to. Is the second one different for X-rays and for a lamp?",
    partialFeedback:
      "One part is there. The explanation needs two lengths and a comparison between them.",
    modelAnswers: [
      "The shift is the same few picometers for every kind of light, but blue light has a wavelength of about 450 nm, so the change is only about a thousandth of a percent and nobody can see it.",
      "the formula only depends on the angle and gives at most 4.85 pm. that is nothing compared to the wavelength of blue light",
      "For X-rays the wavelength is about as small as the shift so you notice it. Visible light has a much longer wavelength and the same shift gets lost.",
      "The change is tiny, a few pm, and visible wavelengths are hundreds of nm.",
    ],
  },
  hints: [
    { text: "Is the first wavelength anywhere in Compton's formula?" },
    { text: "Put the largest value of $1-\\cos\\theta$ into the formula. How long is the result?" },
    { text: "An X-ray in Compton's experiment measured 71 pm from crest to crest. Look up or recall the same length for blue light, and compare." },
  ],
  solution: {
    steps: [
      { description: "The increase depends only on the angle. It is never larger than two Compton wavelengths, for light of any color.", latex: "\\Delta\\lambda \\le \\frac{2h}{m_ec} = 4.85\\text{ pm}" },
      { description: "Blue light has a wavelength of about 450 nm, which is 450 000 pm. So even the largest increase is a tiny part of it.", latex: "\\begin{aligned} \\frac{4.85\\text{ pm}}{450\\,000\\text{ pm}} &= 0.00001 \\\\ &= 0.001\\% \\end{aligned}" },
      { description: "For X-rays of 71 pm the same increase is 7%, which a spectrometer shows clearly." },
    ],
    finalAnswer:
      "The increase is the same few picometers for light of every color, because it depends only on the angle. The wavelength of blue light is about 450 nm, roughly a hundred thousand times longer than that, so the change is about 0.001% and no eye can see it. X-rays have a wavelength of only some tens of picometers, so for them the same increase is easy to measure.",
  },
  explanation: {
    correctIdea: "The shift is the same few picometers for all light, and that is a tiny fraction of the wavelength of visible light.",
    whyCorrect:
      "What can be noticed is the change compared with the wavelength. The change stays the same, and the wavelength of blue light is thousands of times longer than that of an X-ray.",
    whyWrong: [
      "Saying that visible light does not scatter from electrons is not right. It does, and the formula holds for free electrons.",
      "Saying that the formula gives a smaller shift for visible light is not right either. The first wavelength is not in the formula.",
    ],
  },
};
