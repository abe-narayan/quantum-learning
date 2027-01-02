import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const phaseOracleVsDiffusionRole: MultipleChoiceProblem = {
  meta: {
    slug: "phase-oracle-vs-diffusion-role",
    title: "What the Oracle Reflects About, vs. What Diffusion Reflects About",
    course: "quantum-algorithms-i",
    lesson: "quantum-computing/quantum-algorithms-i/grovers-algorithm-oracle-and-diffusion",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["grovers-algorithm"],
    prerequisites: ["quantum-computing/quantum-algorithms-i/grovers-algorithm-oracle-and-diffusion"],
  },
  question: {
    type: "multiple-choice",
    prompt: "In Grover's algorithm, what does the diffusion operator reflect about?",
    options: [
      { id: "a", text: "The uniform superposition $|s\\rangle$" },
      { id: "b", text: "The marked item itself" },
      { id: "c", text: "$|0\\rangle^{\\otimes n}$ directly, with no Hadamards involved" },
      { id: "d", text: "The computational basis as a whole" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Reflecting about the marked item is the oracle's job, not diffusion's.",
      c: "Diffusion is built from $H^{\\otimes n}(2|0\\rangle\\langle 0|-I)H^{\\otimes n}$. The outer Hadamards change which state is reflected about. Follow $|0\\ldots0\\rangle$ out through them.",
      d: "No reflection here is about 'the whole basis'. Diffusion keeps one state fixed: find the one the circuit leaves unchanged.",
    },
    defaultIncorrectFeedback: "Diffusion is the circuit $H^{\\otimes n}(2|0\\rangle\\langle 0|-I)H^{\\otimes n}$. Which state does that circuit leave unchanged?",
  },
  hints: [
    { text: "Diffusion is the circuit $H^{\\otimes n}(2|0\\rangle\\langle 0|-I)H^{\\otimes n}$. Which state does that circuit leave unchanged?" },
    { text: "The middle part, $2|0\\rangle\\langle 0|-I$, leaves $|0\\ldots0\\rangle$ unchanged. Follow that state out through the outer Hadamards." },
    { text: "The oracle, separately, reflects about the unmarked subspace." },
  ],
  solution: {
    steps: [
      { description: "Diffusion is $D = H^{\\otimes n}(2|0\\rangle\\langle 0|-I)H^{\\otimes n}$. Since $H^{\\otimes n}$ sends $|0\\ldots0\\rangle$ to $|s\\rangle$ and is its own inverse, $D = 2|s\\rangle\\langle s|-I$." },
      { description: "So $D$ leaves $|s\\rangle$ unchanged and flips the sign of every state orthogonal to it: a reflection about $|s\\rangle$." },
    ],
    finalAnswer: "The diffusion operator reflects about $|s\\rangle$, the uniform superposition.",
  },
  explanation: {
    correctIdea: "Oracle and diffusion are two reflections about two different states, which is what makes their composition a rotation rather than the identity.",
    whyCorrect: "This distinction is the geometric picture the closed-form Grover success probability is built from.",
    whyWrong: [
      { optionId: "b", text: "Assigns the oracle's job to diffusion. Marking the target is the oracle's reflection, not this one." },
      { optionId: "c", text: "Drops the Hadamards, which are what turn a reflection about $|0\\ldots 0\\rangle$ into a reflection about $|s\\rangle$." },
      { optionId: "d", text: "Names no single state. Diffusion keeps one state fixed and flips the sign of everything orthogonal to it, and that state is $|s\\rangle$." },
    ],
  },
};
