import type { ConceptualProblem } from "@/lib/problems/types";

export const whyTraceOutEverythingIsMeaningless: ConceptualProblem = {
  meta: {
    slug: "why-trace-out-everything-is-meaningless",
    title: "Tracing Out Every Qubit",
    course: "entanglement-and-measurement",
    lesson: "quantum-computing/entanglement-and-measurement/partial-trace-and-reduced-states",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["partial-trace", "conceptual"],
    prerequisites: ["quantum-computing/entanglement-and-measurement/partial-trace-and-reduced-states"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Suppose you trace out every qubit of a normalized state. Using the defining requirement that the partial trace must satisfy, find what 'the reduced state of zero qubits' is, and explain why it cannot tell one input state from another.",
    placeholder: "Think about which observables are left when no qubit is kept...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["equals 1", "is 1", "is just 1", "always 1", "always one", "equal to 1", "equals one", "number 1", "number one", "value 1", "value of 1", "tr(rho) = 1", "trace of rho", "full trace", "get 1", "namely one", "namely 1", "just one", "equal to one", "its just 1", "it is 1", "trace, equal to 1", "trace of rho = 1"],
        missingFeedback:
          "Say what the value is. With no qubit kept, the only observables left are plain numbers, so which reduced state matches their expectation values?",
      },
      {
        phrases: ["every state", "any state","every input", "any input", "same answer", "same value", "same number", "same result", "same for", "no information", "independent of the state", "does not depend", "cannot distinguish", "cannot tell", "doesnt depend", "cant tell", "cant distinguish", "no info", "whatever the state", "look identical", "all look the same", "nothing about which state", "map is constant", "independent of rho", "whatever you", "no matter what state", "cant tell them apart", "cannot tell them apart", "both give", "see difference", "cannot discriminate", "every input gives"],
        missingFeedback:
          "The value is covered. Now say why it is uninformative: compare what two different input states give.",
      },
    ],
    incorrectFeedback: "Go to the equation that defines the partial trace and ask what the operator A can be when the kept register holds no qubits.",
    partialFeedback: "That is half of it. Give both the value of the reduced state and the reason it cannot separate one input state from another.",
    modelAnswers: [
      "With no qubits kept the only observables are plain numbers c, and the requirement says c Tr(rho) equals c times the reduced state, so the reduced state equals 1 by normalization. Every state gives that, so it carries no information.",
      "It is always 1, the full trace of rho. You get the same answer whatever you started with, so it cannot distinguish one state from another.",
    ],
  },
  hints: [
    { text: "Write the defining equation of the partial trace down in full. It has an operator A in it; which register does A act on?" },
    { text: "A register of zero qubits has a one-dimensional state space. What are the operators on it?" },
    { text: "Put a plain number $c$ in place of A and use the normalization of $\\rho$." },
  ],
  solution: {
    steps: [
      { description: "The partial trace is defined by requiring $\\mathrm{Tr}[(A\\otimes I)\\rho]=\\mathrm{Tr}(A\\rho_A)$ for every local observable $A$ on the kept qubits." },
      { description: "With no qubit kept, $A$ is a $1\\times1$ matrix, a number $c$. The requirement reads $c\\,\\mathrm{Tr}(\\rho)=c\\,\\rho_A$, so $\\rho_A=\\mathrm{Tr}(\\rho)=1$." },
      { description: "Every normalized state gives the same value, so the result carries no information about the state." },
    ],
    finalAnswer: "It is the 1×1 matrix [1], the full trace: well defined, the same for every state, and therefore uninformative.",
  },
  explanation: {
    correctIdea: "Tracing out every qubit is the ordinary full trace, which normalization fixes at 1.",
    whyCorrect: "The defining requirement still applies, with numbers as the only observables, and it forces the value 1 for every state.",
    whyWrong: ["Calling the object undefined goes too far: the full trace is perfectly well defined, it is just constant."],
  },
};
