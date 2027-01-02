import type { ConceptualProblem } from "@/lib/problems/types";

export const indistinguishableEnsembles: ConceptualProblem = {
  meta: {
    slug: "indistinguishable-ensembles",
    title: "Telling Two Recipes for I/2 Apart",
    course: "entanglement-and-measurement",
    lesson: "quantum-computing/entanglement-and-measurement/convex-combinations-and-physical-mixtures",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["mixed-states", "convex-combination", "conceptual"],
    prerequisites: ["quantum-computing/entanglement-and-measurement/convex-combinations-and-physical-mixtures"],
  },
  question: {
    type: "conceptual",
    prompt:
      "A 50/50 mix of {$|0\\rangle$,$|1\\rangle$} and a 50/50 mix of {$|+\\rangle$,$|-\\rangle$} both give $\\rho = I/2$. Explain why no possible measurement can determine which ensemble actually prepared a given qubit.",
    placeholder: "Explain using the expectation-value formula...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      // "tr(" strips to "tr", which the validator finds inside "matrices",
      // "structure" and so on, so this group matched answers that asserted the
      // opposite of the point. "trace" already covers the intended route.
      {
        phrases: ["trace", "tr(ρa)", "tr(ρ a)", "expectation value", "expectation values", "density matrix", "density operator", "denisty matrix", "same rho", "born rule", "tr(rho", "rho is the identity", "trace of rho", "trace rho", "from rho", "rho is the same", "same matrix", "same density", "identity over two", "every probability comes", "state is its density",
          // The other way to say why: the numbers any test can return are equal.
          "same statistics", "identical statistics", "same predictions", "identical predictions", "same probabilities", "identical probabilities", "same outcome statistics","same measurement statistics", "same odds", "same results", "same chances", "same result", "50 50 no matter", "coincide", "half and half", "50 50 for both", "rules for measuring", "operator and"],
        missingFeedback:
          "The claim that nothing can tell them apart needs support. Back it with the machinery: name the object every measurement prediction is computed from, and the formula that computes it.",
      },
      {
        phrases: ["depends only on", "depend only on", "only on ρ", "only on rho", "only on the density", "function of ρ", "function of rho", "function of the density", "determined by ρ", "determined by rho", "no experiment", "no measurement can", "cannot distinguish", "can't distinguish", "cannot be distinguished", "indistinguishable", "only sees", "same in any basis", "same in every basis", "any basis you get 50 50", "every basis you get 50 50", "identical outcome", "nothing differs", "how it was made", "look exactly the same", "never enters", "not in the state", "drops out", "no observable", "separates them", "nothing can tell", "only uses rho","not on which", "cannot be discriminated", "both give i 2", "cant tell", "no test can", "cant know", "how it was prepared", "no test", "in every basis", "only cares about", "operationally identical"],
        missingFeedback:
          "The formula is right. Now draw the conclusion from it: say what the outcome statistics are allowed to be a function of, and what follows for two preparations that agree on it.",
      },
    ],
    incorrectFeedback: "Ask what every measurable prediction is computed from. Does the recipe that prepared the qubit appear anywhere in that computation?",
    partialFeedback: "Name the single object every observable's prediction is computed from, and note that both recipes hand you that same object.",
    modelAnswers: [
      "Anything you can measure is an expectation value Tr(rho A), and that formula only sees the density matrix. Both preparations give the same rho = I/2, so every measurement gives identical statistics and no experiment can tell them apart.",
      "The Born rule computes probabilities from the density operator alone. Since the two ensembles have the same density matrix, all predictions depend only on that, so they are indistinguishable.",
    ],
  },
  hints: [
    { text: "Write down the formula that turns a state and an observable into a measurable prediction. Which objects enter it?" },
    { text: "The two preparation stories differ, but what mathematical object do they share?" },
    { text: "If every quantity an experiment can estimate is computed from that shared object, what follows about telling the two stories apart?" },
  ],
  solution: {
    steps: [
      { description: "Any observable's expectation value is $\\langle A\\rangle=\\text{Tr}(\\rho A)$, a function of $\\rho$ alone." },
      { description: "Both ensembles produce the identical $\\rho=I/2$, so $\\text{Tr}(\\rho A)$ is identical for every observable $A$." },
      { description: "Since every possible measurement's statistics reduce to some $\\operatorname{Tr}(\\rho A)$, no experiment can distinguish the two preparations." },
    ],
    finalAnswer: "Every measurable prediction is an expectation value $\\operatorname{Tr}(\\rho A)$, computed from $\\rho$ alone, and both ensembles hand you the same $\\rho$. So no experiment can distinguish them.",
  },
  explanation: {
    correctIdea: "Measurable physics is a function of $\\rho$ alone; ensembles giving identical $\\rho$ are physically identical states.",
    whyCorrect: "This follows directly from $\\langle A\\rangle = \\operatorname{Tr}(\\rho A)$ holding for every observable, with no dependence on the preparation recipe.",
    whyWrong: ["Arguing 'in principle, a clever enough experiment could tell' contradicts the fact that all measurement statistics are already determined by $\\rho$ alone."],
  },
};
