import type { ConceptualProblem } from "@/lib/problems/types";

export const whatAChshViolationRulesOut: ConceptualProblem = {
  meta: {
    slug: "what-a-chsh-violation-rules-out",
    title: "What a Measured CHSH Violation Actually Rules Out",
    course: "entanglement-and-measurement",
    lesson: "quantum-computing/entanglement-and-measurement/the-chsh-inequality",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["chsh", "bell-theorem", "conceptual"],
    prerequisites: ["quantum-computing/entanglement-and-measurement/the-chsh-inequality"],
  },
  question: {
    type: "conceptual",
    prompt:
      "A real laboratory experiment measures $|S| > 2$. Explain why this is a stronger conclusion than 'quantum mechanics is confirmed'. Which class of alternative theories does it rule out, and which class does it leave untouched?",
    placeholder: "Think about what the CHSH inequality was actually proven to bound...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["local hidden variable", "local hidden-variable", "local hidden var", "lhv", "every local", "all local", "any local", "local theor", "local model", "local realis", "locally realistic", "nothing travels faster than light", "nothing goes faster than light", "local explanation", "local ones", "local are dead", "local hiden var"],
        missingFeedback:
          "Name the class of theories the inequality was proven about, and say that a violation takes out all of them at once rather than confirming one theory.",
      },
      {
        phrases: [
          "not nonlocal",
          "not non local",
          "bohm",
          "de broglie",
          "pilot wave",
          "pilot-wave",
          "not ruled out",
          "untouched",
          "unaffected",
          "says nothing about",
          "still allowed",
          "still viable",
          "doesnt rule out nonlocal",
          "does not rule out nonlocal",
          "cannot rule out nonlocal",
          "cant rule out nonlocal",
          "does not exclude nonlocal",
          "cant exclude nonlocal",
          "cant exclude theories where",
          "left standing",
          "light influences are left alone",
          "wave theory survives",
          "bohm survives",
          "nonlocal ones survive",
          "nonlocal ones are fine",
          "nonlocal hidden variables can still work",
          "nonlocal theories can still work",
          "nonlocal explanations are not affected",
        ],
        missingFeedback:
          "What the violation excludes is covered. The question also asks what escapes: identify the assumption the proof leans on, then ask what happens to a hidden-variable theory that simply declines to make it.",
      },
    ],
    incorrectFeedback: "Recall what the CHSH inequality proof assumed: a class of theories defined by one specific property, not 'classical physics' in general.",
    partialFeedback: "Name both halves: which category is excluded, and which kind of alternative escapes.",
    modelAnswers: [
      "Given the proof's assumptions (outcomes fixed by shared variables and local settings, with settings chosen independently of those variables), it rules out every local hidden-variable theory in one go, not just one particular model. It leaves nonlocal hidden-variable theories like de Broglie-Bohm untouched.",
      "A |S|>2 result kills the whole class of locally realistic models at once, assuming the settings are chosen freely and independently of the hidden variables. It says nothing about pilot-wave style nonlocal theories, which are still viable.",
    ],
  },
  hints: [
    { text: "What defining assumption did the CHSH derivation make about how each side's outcome may depend on the measurement settings? The proof covers every theory sharing that assumption." },
    { text: "A measured $|S| > 2$ therefore condemns an entire category of models at once. Which category, defined by which property?" },
    { text: "Now think of hidden-variable theories that reject that assumption. Did the derivation ever constrain them?" },
  ],
  solution: {
    steps: [
      { description: "The CHSH inequality's proof covers every possible local hidden-variable (LHV) model, not just one specific classical guess." },
      { description: "A measured $|S| > 2$ therefore rules out the entire category of LHV theories simultaneously, not merely 'a' classical explanation." },
      { description: "Nonlocal hidden-variable theories (e.g. Bohmian mechanics) were never covered by the proof's locality assumption, so a CHSH violation says nothing about them." },
    ],
    finalAnswer: "It rules out every local hidden-variable theory at once (given freely chosen, independent measurement settings), but says nothing about nonlocal hidden-variable theories.",
  },
  explanation: {
    correctIdea: "Bell's theorem's power comes from covering an entire category of theories with one proof, not from testing one specific alternative.",
    whyCorrect: "This is precisely why physicists treat CHSH violations as ruling out local realism in general, rather than just disproving one particular classical model.",
    whyWrong: ["Saying it 'proves quantum mechanics is correct' overstates the result: it rules out local hidden-variable theories, not every conceivable alternative."],
  },
};
