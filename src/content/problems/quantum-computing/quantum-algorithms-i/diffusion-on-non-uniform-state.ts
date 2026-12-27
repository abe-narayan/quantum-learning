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
    prompt: "Apply the diffusion operator to $|00\\rangle$ directly (not the uniform superposition $|s\\rangle$). What is P(measuring $|00\\rangle$) afterward?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "Diffusion fixes $|s\\rangle$ alone. $|00\\rangle$ is a different state, so nothing guarantees it comes back unchanged.",
    nearMisses: [
      { value: 1, feedback: "Probability 1 would mean diffusion is the identity. It fixes $|s\\rangle$ alone; on $|00\\rangle$ it returns $|s\\rangle  -|00\\rangle$, whose $|00\\rangle$ amplitude is −1/2." },
      { value: 0, feedback: "The $|00\\rangle$ amplitude does not vanish: $2|s\\rangle\\langle s| - I$ sends $|00\\rangle$ to $|s\\rangle  -|00\\rangle$, leaving −1/2 on $|00\\rangle$. Square that magnitude." },
      { value: 0.5, feedback: "0.5 is the surviving amplitude's magnitude, not its square. The probability is that magnitude squared." },
    ],
  },
  hints: [
    { text: "The 'fixes $|s\\rangle$ exactly' guarantee only applies to $|s\\rangle$ itself, not to an arbitrary input like $|00\\rangle$." },
    { text: "$|00\\rangle$ has overlap with $|s\\rangle$ of exactly $1/\\sqrt{N}$ ($N = 4$ here), not 1." },
    { text: "Work through $H^{\\otimes 2}$, the reflection, and $H^{\\otimes 2}$ again applied to $|00\\rangle$ specifically." },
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
    whyCorrect: "Computing it directly gives only 0.25 probability remaining on $|00\\rangle$, confirming that diffusion moves this state.",
    whyWrong: ["Assuming diffusion always returns 1.0 confuses 'fixes the state $|s\\rangle$' with 'is the identity on every state'. Those are different claims."],
  },
};
