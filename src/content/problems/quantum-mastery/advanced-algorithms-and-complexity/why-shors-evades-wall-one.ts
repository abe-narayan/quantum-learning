import type { ConceptualProblem } from "@/lib/problems/types";

export const whyShorsEvadesWallOne: ConceptualProblem = {
  meta: {
    slug: "why-shors-evades-wall-one",
    title: "Why Shor's Algorithm Evades the Oracle-Separation Wall",
    course: "advanced-algorithms-and-complexity",
    lesson: "quantum-mastery/advanced-algorithms-and-complexity/capstone-what-scale-actually-requires",
    difficulty: "master",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["capstone", "synthesis", "shors-algorithm"],
    prerequisites: ["quantum-mastery/advanced-algorithms-and-complexity/capstone-what-scale-actually-requires"],
  },
  question: {
    type: "conceptual",
    prompt: "The lesson BQP and Oracle Complexity showed that Deutsch-Jozsa's and Simon's algorithms' speedups are oracle-relative, not unconditional proof of quantum advantage on real problems, and that BBBV's bound only rules out black-box search. Explain precisely why Shor's algorithm is not vulnerable to either critique. What specifically about factoring makes it different from an unstructured black-box promise problem?",
    placeholder: "Think about whether factoring's structure is ever hidden from the algorithm the way an oracle hides f...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["has structure", "have structure", "structure of a", "exploits structure", "uses the structure", "uses its structure", "structured problem", "factoring is structured","not a black box", "explicit", "number-theoretic", "known function", "built from the number", "built from n itself", "build the circuit", "write the circuit", "no oracle", "no hidden oracle", "made from n", "knows exactly what f", "knows what f", "compile into gates", "concrete", "not a promise", "nothing is hidden", "not hidden", "function is public", "not a mystery box", "not blind search", "from the number", "know the number", "written down", "nobody hides"],
        missingFeedback:
          "Say what the algorithm is actually given when it factors a number, and whether that is the same kind of access an oracle problem grants.",
      },
      {
        phrases: ["period", "modular", "period-finding", "order finding", "qft", "fourier", "finds the order", "order of a number", "repeats", "in a loop", "rhythm"],
        missingFeedback:
          "You have said the input is not opaque. Now say what property of the function the algorithm goes after, and the transform it uses to get at it.",
      },
    ],
    incorrectFeedback: "The wall in question is a statement about algorithms that may only ask a box for values of an unknown function. Ask whether factoring puts an algorithm in that situation: what is it actually handed, and does it know which function it is evaluating? Name the feature of $a^x \\bmod N$ that the algorithm reads off, and say why a bound proved for unstructured search does not cover it.",
    partialFeedback: "Half of it is there. Be specific about what the algorithm already knows about $a^x \\bmod N$ before it starts, and about which feature of that function it extracts. Then say why a bound proved for unstructured search cannot reach it.",
    modelAnswers: [
      "Factoring is not a black box problem. The algorithm is handed the number and builds modular exponentiation explicitly from it, so the speedup is not stated relative to any oracle. Nor is it unstructured search: a^x mod N is periodic, and the QFT finds that period, which is structure the BBBV search bound says nothing about.",
      "The oracle separations are theorems about opaque functions. Shor's claim is about factoring, where the modular exponentiation function is explicit and structured, and the speedup comes from Fourier transforming to read off its unknown period. The catch is that the classical hardness of factoring is unproved.",
    ],
  },
  hints: [
    { text: "Deutsch-Jozsa and Simon's algorithms are analyzed assuming zero knowledge of f beyond the ability to query it." },
    { text: "Shor's algorithm, by contrast, knows exactly which function it is evaluating and could write it down on paper." },
    { text: "Ask which feature of that written-down function the transform at the heart of the algorithm is extracting, and whether a bound about opaque boxes can say anything about extracting it." },
  ],
  solution: {
    steps: [
      { description: "Deutsch-Jozsa's and Simon's separations are proven in a model that only ever grants query access to an unknown f; the classical lower bounds rely entirely on the algorithm being unable to inspect f's internals." },
      { description: "Factoring hands the algorithm $N$ itself, and from it an explicit circuit for $a^x \\bmod N$ can be built. The period is unknown, and the QFT finds it. That step only evaluates the function, so it would work on a black box too; what it needs is that the function repeats, which is structure unstructured search does not have." },
      { description: "So BBBV's bound, which is about unstructured search, does not limit it, and the factoring speedup is not stated relative to any oracle. The price is that the advantage is conditional: nobody has proved that factoring is classically hard." },
    ],
    finalAnswer: "Factoring's input is $N$ itself, and the periodic structure of $a^x \\bmod N$ lets the QFT find its period, so neither BBBV's unstructured-search bound nor the oracle-relative caveat applies; the advantage is instead conditional on factoring being classically hard.",
  },
  explanation: {
    correctIdea: "The oracle-relative critique targets claims proved only about access to an opaque function; Shor's claim is about factoring, an explicitly given problem, and rests on periodic structure that unstructured search lacks.",
    whyCorrect: "The lesson BQP and Oracle Complexity separates 'provably optimal for black-box search' from 'structured problems remain fair game'. Shor's algorithm is the concrete inhabitant of the second category, which is why the first says nothing about it.",
    whyWrong: ["Attributing Shor's speedup to 'quantum parallelism' alone, without naming the specific structural exploitation (period-finding via the QFT), misses the actual reason it evades the oracle-model critique."],
  },
};
