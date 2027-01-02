import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const sameCapabilityDifferentErgonomics: MultipleChoiceProblem = {
  meta: {
    slug: "same-capability-different-ergonomics",
    title: "Do Different SDKs Have Fundamentally Different Capabilities?",
    course: "programming-quantum-computers",
    lesson: "quantum-software/programming-quantum-computers/quantum-sdks-overview",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "multiple-choice",
    tags: ["sdks"],
    prerequisites: ["quantum-software/programming-quantum-computers/quantum-sdks-overview"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Do Qiskit, Cirq, and PennyLane differ in what they can compute, or in how it feels to write?",
    options: [
      { id: "a", text: "In how it feels: all three express the same circuits and can each reach several providers, differing in ergonomics" },
      { id: "b", text: "In what they compute: each is tied to its own vendor's hardware, so a circuit does not port between them" },
      { id: "c", text: "In how it feels, except for gradients: only PennyLane can differentiate a circuit, which the others cannot" },
      { id: "d", text: "In what they compute: only Qiskit's transpiler reaches hardware-native gate sets, so only it runs on devices" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Each SDK has a home vendor, but all three reach multiple providers, and a circuit is portable through OpenQASM in any case. Vendor affinity is an ecosystem fact, not a capability wall.",
      c: "Half right, and the half it gets wrong is the important one. The parameter-shift rule is implemented in several major SDKs, so gradients are an ergonomics difference like all the others, not the one exception to the rule.",
      d: "Each of the three transpiles to hardware-native gate sets and reaches real devices through at least one provider. Transpiler maturity differs; access does not.",
    },
    defaultIncorrectFeedback: "Ask whether anything named is something the other SDKs cannot do, or something they make you work harder to do.",
  },
  hints: [
    { text: "Separate two questions: what a framework can express, and how much work it takes you to express it." },
    { text: "All three compile down to the same gate model and can emit and consume OpenQASM, a text format for circuits." },
    { text: "A real difference in capability would mean some circuit one SDK can run and another cannot express at all." },
  ],
  solution: {
    steps: [{ description: "All three describe the same gate model, transpile to hardware-native gate sets, and reach multiple providers. What separates them is the shape of the API, the ecosystem each sits in, and which workflows feel natural." }],
    finalAnswer: "In how it feels to write: the three share the same underlying capability, and differ in ergonomics and ecosystem.",
  },
  explanation: {
    correctIdea: "Framework choice here is a question of fit, not of reach. Each of these SDKs can express what the others can.",
    whyCorrect: "All three describe the same gate model, transpile to hardware-native gate sets, and reach multiple providers, so nothing here is computable in one and not another. What differs is the shape of the API and the ecosystem around it.",
    whyWrong: [
      { optionId: "b", text: "Turns vendor affinity into a hard restriction. All three target multiple providers." },
      { optionId: "c", text: "Gets the shape right and then carves out one exception that is not there. Several major SDKs implement the parameter-shift rule." },
      { optionId: "d", text: "Turns transpiler maturity into a monopoly on hardware access." },
    ],
  },
};
