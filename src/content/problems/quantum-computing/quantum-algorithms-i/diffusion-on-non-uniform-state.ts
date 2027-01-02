import { StateVector } from "@/lib/quantum/state";
import { groverDiffusion } from "@/lib/quantum/grover";
import type { NumericProblem } from "@/lib/problems/types";

const state = StateVector.basis(2, 0); // |00>, not the uniform superposition
const result = groverDiffusion(state);
const value = result.probabilities()[0];

export const diffusionOnNonUniformState: NumericProblem = {
  meta: {
    slug: "diffusion-on-non-uniform-state",
    title: "Applying Diffusion to |00⟩ Instead of |s⟩",
    course: "quantum-algorithms-i",
    lesson: "quantum-computing/quantum-algorithms-i/grovers-algorithm-oracle-and-diffusion",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["grovers-algorithm", "diffusion"],
    prerequisites: ["quantum-computing/quantum-algorithms-i/grovers-algorithm-oracle-and-diffusion"],
  },
  question: {
    type: "numeric",
    prompt: "Grover's diffusion operator is $2|s\\rangle\\langle s| - I$, where $|s\\rangle$ is the uniform superposition of all two-qubit basis states. Apply it to $|00\\rangle$ directly (not to $|s\\rangle$). What is P(measuring $|00\\rangle$) afterward?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "Diffusion fixes $|s\\rangle$ alone. $|00\\rangle$ is a different state, so nothing guarantees it comes back unchanged.",
    nearMisses: [
      { value: 1, feedback: "Probability 1 would mean $|00\\rangle$ came back unchanged, as if diffusion were the identity. It leaves $|s\\rangle$ unchanged, not every state. Apply $2|s\\rangle\\langle s| - I$ to $|00\\rangle$ and read the coefficient left on $|00\\rangle$." },
      { value: 0, feedback: "0 would mean the two terms of $|s\\rangle  -|00\\rangle$ cancel on $|00\\rangle$. That would need $|s\\rangle$ to put a whole unit there, but it spreads its amplitude over four basis states." },
      { value: 0.5, feedback: "0.5 is the surviving amplitude's magnitude, not its square. The probability is that magnitude squared." },
    ],
  },
  hints: [
    { text: "$|00\\rangle$ is not $|s\\rangle$, so it need not come back unchanged. Apply $2|s\\rangle\\langle s| - I$ to it one term at a time; the first term needs the overlap $\\langle s|00\\rangle$." },
    { text: "$|00\\rangle$ has overlap with $|s\\rangle$ of exactly $1/\\sqrt{N}$ ($N = 4$ here), not 1." },
    { text: "Collect both contributions to the coefficient of $|00\\rangle$, one from the $|s\\rangle$ term and one from $-|00\\rangle$. Then square its magnitude." },
  ],
  solution: {
    steps: [
      { description: "$H^{\\otimes 2}|00\\rangle = |s\\rangle$ (the uniform superposition itself)." },
      { description: "Written as $2|s\\rangle\\langle s|-I$, diffusion sends $|00\\rangle$ to $2\\langle s|00\\rangle|s\\rangle  -|00\\rangle$. With $N = 4$, $\\langle s|00\\rangle = 1/2$, so this is $|s\\rangle  -|00\\rangle$." },
      { description: "$|s\\rangle$ carries amplitude 1/2 on $|00\\rangle$, so the surviving $|00\\rangle$ amplitude is 1/2 − 1 = −1/2, and $P = (-1/2)^2 = 0.25$." },
    ],
    finalAnswer: "$P(|00\\rangle)$ after diffusion applied to $|00\\rangle = 0.25$, not 1. Diffusion does not fix an arbitrary input the way it fixes $|s\\rangle$.",
  },
  explanation: {
    correctIdea: "The '$2|s\\rangle\\langle s|-I$ fixes $|s\\rangle$' identity is specific to $|s\\rangle$. It does not make diffusion the identity operator on every state.",
    whyCorrect: "Diffusion is a reflection about $|s\\rangle$: it keeps the part of a state along $|s\\rangle$ and flips the sign of the rest. $|00\\rangle$ has both parts, so it comes out as a different state.",
    whyWrong: ["Assuming diffusion always returns 1.0 confuses 'fixes the state $|s\\rangle$' with 'is the identity on every state'. Those are different claims."],
  },
};
