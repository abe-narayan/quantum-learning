import type { ConceptualProblem } from "@/lib/problems/types";

export const qftReducesToHadamard: ConceptualProblem = {
  meta: {
    slug: "qft-reduces-to-hadamard",
    title: "Why QFT Equals H for a Single Qubit",
    course: "quantum-algorithms-i",
    lesson: "quantum-computing/quantum-algorithms-i/the-quantum-fourier-transform",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["qft"],
    prerequisites: ["quantum-computing/quantum-algorithms-i/the-quantum-fourier-transform"],
  },
  question: {
    type: "conceptual",
    prompt: "Using the QFT's defining formula, show why $\\mathrm{QFT}|0\\rangle$ equals $H|0\\rangle$ when $n=1$.",
    placeholder: "Plug j=0, N=2 into the QFT formula...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["e^0", "e^{0}", "exponent is 0", "exponent is zero", "zero exponent", "phase factor", "every phase", "each phase", "phases are 1", "phases are all 1", "phases are one", "phases all", "exp(0)", "both with coefficient","phase is 1", "phase equals 1", "no phase", "both terms 1", "all terms equal", "e^(0)", "exponent vanishes", "exponent becomes 0", "exponentials equal 1", "all ones", "turns into 1", "exponential 1", "omega^0", "jk=0", "root of unity", "first column",],
        missingFeedback:
          "Substitute the values in and look at the exponent. Say what number each term of the sum gets multiplied by when $j = 0$.",
      },
      {
        phrases: ["1/√2", "1/sqrt(2)", "1/sqrt2", "1/root 2", "equal superposition", "plus state", "|+>", "|+⟩", "h|0", "hadamard on |0", "same state as", "identical to h", "matches h", "sqrt", "root 2", "root two", "square root of 2", "square root of two", "equal weight", "equal amplitude", "hadamard"],
        missingFeedback:
          "Now write out the state the simplified sum leaves and name the familiar single-qubit state it equals.",
        anchors: {
          "|+>": "Ket notation strips to nothing, so it is matched raw. This is the ASCII form a student types without a special keyboard.",
          "|+⟩": "The same ket in unicode angle-bracket notation.",
        },
      },
    ],
    incorrectFeedback: "Put $j = 0$ and $N = 2$ into the defining sum. Evaluate the two exponentials that result, and compare the vector you get with what a Hadamard does to the zero state.",
    partialFeedback: "Now write the other side out in full: what vector does the Hadamard send the zero state to? Then set the two vectors beside each other.",
    modelAnswers: [
      "Put j=0 and N=2 into the QFT sum. Every exponent is 0, so every phase factor is 1, and you are left with (1/sqrt(2))(|0>+|1>). That is exactly H|0>, the plus state.",
      "With j=0 the exponent is zero for both terms, so all terms equal 1 and the sum is (1/sqrt(2))(|0>+|1>). That is an equal superposition, identical to H acting on |0>.",
    ],
  },
  hints: [
    { text: "Write the defining sum for $\\mathrm{QFT}|j\\rangle$ with $N = 2$, leaving $j$ general. Count its terms." },
    { text: "Now set $j = 0$ and look at what each exponential's argument becomes." },
    { text: "Evaluate the two exponentials and write the resulting two-component vector. Then write the vector the Hadamard produces from the zero state and compare." },
  ],
  solution: {
    steps: [
      { description: "$\\mathrm{QFT}|0\\rangle = (1/\\sqrt{2})(e^0|0\\rangle+e^0|1\\rangle) = (1/\\sqrt{2})(|0\\rangle+|1\\rangle)$." },
      { description: "This is exactly $H|0\\rangle$ by H's own definition." },
    ],
    finalAnswer: "Acting on $|0\\rangle$, every phase factor in the sum is $e^0=1$, so $\\mathrm{QFT}|0\\rangle = (1/\\sqrt{2})(|0\\rangle +|1\\rangle)$, which is exactly $H|0\\rangle$.",
  },
  explanation: {
    correctIdea: "With $j = 0$, every phase factor in the QFT sum equals 1, reproducing exactly H's own output.",
    whyCorrect: "Both $\\mathrm{QFT}|0\\rangle$ and $H|0\\rangle$ evaluate to $(|0\\rangle +|1\\rangle)/\\sqrt{2}$. With $j=1$ the second term of the sum picks up $e^{i\\pi}=-1$, giving $(|0\\rangle-|1\\rangle)/\\sqrt{2}=H|1\\rangle$. The two gates agree on both basis states, so for one qubit they are the same gate.",
    whyWrong: ["Just asserting 'they're both known to be equal' without doing the substitution skips the actual derivation the question asks for."],
  },
};
