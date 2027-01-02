import type { ConceptualProblem } from "@/lib/problems/types";

export const whyClassificationMattersForMitigation: ConceptualProblem = {
  meta: {
    slug: "why-classification-matters-for-mitigation",
    title: "Why Misclassifying an Error Wastes Engineering Effort",
    course: "noise-decoherence-and-scaling",
    lesson: "quantum-hardware/noise-decoherence-and-scaling/sources-of-noise",
    difficulty: "advanced",
    estimatedMinutes: 7,
    problemType: "conceptual",
    tags: ["noise-sources", "conceptual"],
    prerequisites: ["quantum-hardware/noise-decoherence-and-scaling/sources-of-noise"],
  },
  question: {
    type: "conceptual",
    prompt:
      "An engineer misdiagnoses an incoherent (environmental) error as coherent (miscalibration) and responds by recalibrating, repeatedly. Explain what tuning actually repairs, why it cannot touch this particular fault, and what should have been reached for instead.",
    placeholder: "Tuning repairs..., but an environmental error is instead..., so what is needed here is...",
  },
  answer: {
    type: "conceptual",
    asWritten: ["fix"],
    requiredConceptGroups: [
      {
        phrases: ["systematic", "deterministic parameter", "drifted setting", "control parameter", "miscalibrated value", "wrong value of a setting", "control parameters", "knobs set wrong", "miscalibrated pulse", "wrong setting", "adjusts settings", "repeatable errors", "same way every time", "over rotations", "fixes settings", "settings that are off", "wrong knob", "knob setting", "wrong pulse", "set wrong", "reproducible", "repeat the same way", "drifted", "offsets", "miscalibration", "under rotations", "wrong rotation", "pulse parameters", "repair the pulses", "deterministic", "control terms", "bad parameters", "coherent errors"],
        missingFeedback:
          "Start with the first part. Say what kind of quantity a tuning pass is capable of moving, in the vocabulary the lesson uses for it, before saying what it cannot reach.",
      },
      {
        phrases: ["wasted effort", "no improvement", "does not fix", "doesn't fix", "cannot fix", "cant fix", "recalibrating will not fix", "wont help", "will not help", "doesnt help", "nothing improves", "no knob", "waste of time", "does nothing", "buys nothing", "cannot recover", "already left", "environmental loss", "cant help", "does not help", "cannot bring back", "cant bring back", "no dial", "not a setting", "isnt a setting", "no setting", "no control setting", "useless", "wasted", "cant fix random", "is random", "not predictable", "lost to the environment", "information is lost", "losing info", "leaked", "calibration undoes", "not environmental noise", "keeps coming back", "arises from coupling", "decoherence is not", "noise from outside", "from the surroundings"],
        missingFeedback:
          "You have named what tuning repairs, but not the verdict on this fault. State plainly what the repeated tuning achieves against this fault.",
      },
      {
        phrases: ["shield", "shielding", "isolation", "isolate", "decoupling", "error correction", "error correcting", "qec", "better materials", "improve materials", "colder", "filtering", "protect it more", "codes that catch", "encode it", "suppression"],
        missingFeedback:
          "The diagnosis is right and the remedy is missing. Something does help against a fault of this kind, and it is not on the control rack. Name it.",
      },
    ],
    incorrectFeedback:
      "Three things are needed. Say what tuning is capable of moving, in terms of the kind of quantity a knob sets. Say why that intervention cannot reach a fault whose information has already escaped into the surroundings. Then name what the engineer should have reached for instead, because something does help here and it is not on the control rack.",
    partialFeedback:
      "Part of it is there. The answer still has to say why no knob setting reaches a fault of that kind, and what the engineer should have reached for instead.",
    modelAnswers: [
      "Tuning only repairs a control parameter that has drifted from its correct setting, a systematic offset in a knob. An environmental error is information that has already left the qubit, so recalibrating does not fix it and the repeated attempts are wasted effort. What was needed instead was better isolation and shielding, dynamical decoupling, or eventually error correction.",
      "Recalibration corrects a miscalibrated value, a deterministic parameter that has been set wrong. It does not repair environmental loss, because nothing about the setting was wrong in the first place. The right moves are shielding, filtering, colder operation, or dynamical decoupling.",
    ],
  },
  hints: [
    {
      text: "Sort the two error classes by what it takes to undo them. One of them is a number somebody chose that is now wrong, and that admits a particular kind of intervention.",
    },
    {
      text: "The other class is information that has crossed out of the qubit into its surroundings. Ask whether any setting on the control rack reaches across that boundary.",
    },
    {
      text: "Now separate the two costs of the misdiagnosis: what the repeated tuning achieves against this fault, and what is not being built while it goes on. The second half needs you to name an actual remedy.",
    },
  ],
  solution: {
    steps: [
      { description: "A tuning pass moves a systematic, deterministic parameter back to the value it was supposed to have. That is the entire scope of what it can repair." },
      { description: "An incoherent error is not one wrong number anywhere. It is either information that has passed into the surroundings or a kick that differs from run to run, so no single setting cancels it." },
      { description: "So the repeated recalibration does not repair the fault, while the interventions that would help, better isolation and shielding, filtering, dynamical decoupling and ultimately error correction, go unstarted." },
    ],
    finalAnswer:
      "Tuning repairs a control parameter that has drifted from its correct setting, and nothing else. An environmental fault is information that has already left the qubit, so tuning does not repair it, and the engineering time is spent while the real remedies, better isolation and shielding or eventually error correction, go unbuilt.",
  },
  explanation: {
    correctIdea:
      "An error's class determines which family of interventions applies at all. Get the class wrong and you end up with no fix at all, at full engineering cost.",
    whyCorrect:
      "Calibration moves a number the operator controls, and a coherent error is a wrong value of such a number, so calibration reaches it. An incoherent error is information that has already left the qubit, and no dial brings it back. Naming the remedy makes the diagnosis something you can act on.",
    whyWrong: [
      "Saying the tuning 'works less well' treats a category error as a matter of degree. It is not: recalibration does not repair this fault. (Retuning for faster gates can reduce exposure time, but that avoids the fault rather than repairing it.)",
      "Stopping at the diagnosis, without naming isolation, decoupling or error correction, leaves the engineer knowing what not to do and not what to do.",
    ],
  },
};
