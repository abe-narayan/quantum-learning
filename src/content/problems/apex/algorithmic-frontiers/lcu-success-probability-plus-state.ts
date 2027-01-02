import type { NumericProblem } from "@/lib/problems/types";

export const lcuSuccessProbabilityPlusState: NumericProblem = {
  meta: {
    slug: "lcu-success-probability-plus-state",
    title: "Block-Encoding Success Probability for |+⟩",
    course: "algorithmic-frontiers",
    lesson: "apex/algorithmic-frontiers/block-encodings-and-linear-combinations-of-unitaries",
    difficulty: "intermediate",
    estimatedMinutes: 8,
    problemType: "numeric",
    tags: ["block-encoding", "lcu", "post-selection"],
    prerequisites: ["apex/algorithmic-frontiers/block-encodings-and-linear-combinations-of-unitaries"],
  },
  question: {
    type: "numeric",
    prompt:
      "This lesson's worked example block-encodes $A = (X+Z)/2$ via PREPARE (a Hadamard on the ancilla), SELECT ($X$ on the system in the ancilla=0 branch via a CNOT with an $X$ on the ancilla before and after it, $Z$ on the system in the ancilla=1 branch via CZ), and PREPARE$^\\dagger$ (another Hadamard). If the system qubit starts in $|+\\rangle = (|0\\rangle+|1\\rangle)/\\sqrt{2}$ instead of the lesson's own example state, what is the probability of measuring the ancilla in $|0\\rangle$ after running the circuit?",
    inputHint: "a decimal between 0 and 1",
  },
  answer: {
    type: "numeric",
    value: 0.5,
    tolerance: 0.01,
    incorrectFeedback:
      "Use $X|+\\rangle=|+\\rangle$ and $Z|+\\rangle=|-\\rangle$ to get $A|+\\rangle = \\tfrac{X+Z}{2}|+\\rangle = (|+\\rangle+|-\\rangle)/2$. Expand $|+\\rangle$ and $|-\\rangle$ in the computational basis, simplify (the $|1\\rangle$ components cancel), then take the squared norm of the result. That norm-squared is the success probability, as this lesson derived ($\\|\\alpha\\|_1 = 1$ here, so there is no extra rescaling).",
    nearMisses: [
      {
        value: Math.SQRT1_2,
        feedback:
          "$1/\\sqrt{2}$ is the norm of $A|+\\rangle$, the amplitude. The post-selection probability is that norm squared, so square it once more.",
      },
      {
        value: 0.25,
        feedback:
          "0.25 comes from squaring the coefficient 1/2 in $(|+\\rangle+|-\\rangle)/2$ without noticing that $|+\\rangle+|-\\rangle = \\sqrt{2}\\,|0\\rangle$ carries a factor of $\\sqrt{2}$ of its own.",
      },
    ],
  },
  hints: [
    { text: "The success probability of post-selecting the ancilla on $|0\\rangle$ is $\\|A|\\psi\\rangle\\|^2$ whenever $\\|\\alpha\\|_1 = 1$, as it is here ($\\alpha_0=\\alpha_1=1/2$ sum to 1). This lesson derived that fact rather than asserting it." },
    { text: "$|+\\rangle$ is an eigenstate of $X$: $X|+\\rangle=|+\\rangle$. It is not one of $Z$, which flips the sign of $|1\\rangle$: $Z|+\\rangle=|-\\rangle$." },
    { text: "$A|+\\rangle = (|+\\rangle+|-\\rangle)/2$. Writing both in the computational basis, the $|1\\rangle$ components cancel and only a $|0\\rangle$ component survives." },
  ],
  solution: {
    steps: [
      { description: "Use $X|+\\rangle=|+\\rangle$ and $Z|+\\rangle=|-\\rangle$, so $A|+\\rangle=\\frac{X|+\\rangle+Z|+\\rangle}{2}=\\frac{|+\\rangle+|-\\rangle}{2}$." },
      { description: "Expand in the computational basis: $|+\\rangle=\\frac{|0\\rangle+|1\\rangle}{\\sqrt2}$ and $|-\\rangle=\\frac{|0\\rangle-|1\\rangle}{\\sqrt2}$, so $|+\\rangle+|-\\rangle=\\sqrt2|0\\rangle$, giving $A|+\\rangle=\\frac{1}{\\sqrt2}|0\\rangle$." },
      { description: "The success probability is $\\|A|+\\rangle\\|^2=\\left(\\frac{1}{\\sqrt2}\\right)^2=\\frac12$." },
    ],
    finalAnswer: "0.5",
  },
  explanation: {
    correctIdea:
      "The ancilla-$|0\\rangle$ success probability of a normalized ($\\|\\alpha\\|_1=1$) block encoding is $\\|A|\\psi\\rangle\\|^2$, computed directly from A's action on the input state, with no need to re-simulate the whole circuit.",
    whyCorrect:
      "This is the general formula this lesson derives via the PREPARE/SELECT/PREPARE$^\\dagger$ sandwich, specialized to this lesson's own A and $\\|\\alpha\\|_1=1$.",
    whyWrong: [
      "Carrying the 1/2 from the lesson's worked example over to every operator $A$ is wrong in general. It is a constant 1/2 here for every input because $A^2=I/2$ for this particular $A$ (X and Z anticommute), not because block encodings behave that way.",
    ],
  },
};
