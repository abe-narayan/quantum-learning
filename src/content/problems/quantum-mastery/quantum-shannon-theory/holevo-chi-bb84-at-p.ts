import type { NumericProblem } from "@/lib/problems/types";

export const holevoChiBb84AtP: NumericProblem = {
  meta: {
    slug: "holevo-chi-bb84-at-p",
    title: "The Holevo Quantity for a Non-Orthogonal Ensemble Through Noise",
    course: "quantum-shannon-theory",
    lesson: "quantum-mastery/quantum-shannon-theory/capstone-what-can-be-sent-through-noise",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["holevo-quantity", "classical-capacity", "depolarizing-channel"],
    prerequisites: ["quantum-mastery/quantum-shannon-theory/capstone-what-can-be-sent-through-noise"],
  },
  question: {
    type: "numeric",
    prompt:
      "The capstone's two-state ensemble $\\{1/2,|0\\rangle\\langle 0|;\\; 1/2, |+\\rangle\\langle +|\\}$ is sent through the depolarizing channel $N_p(\\rho) = (1-p)\\rho + p\\,I/2$ at $p = 0.2$. Sending each pure state through the channel gives two identical individual output entropies $S(N_{0.2}(|0\\rangle\\langle 0|)) = S(N_{0.2}(|+\\rangle\\langle +|)) = 0.46900$ bits (by the symmetry of the two Bloch vectors), and the average output state has entropy $S(\\text{avg}) = 0.75494$ bits. Compute the Holevo quantity $\\chi(0.2) = S(\\text{avg})$ - average individual entropy.",
    inputHint: "in bits, 4 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.28594,
    tolerance: 0.001,
    incorrectFeedback:
      "$\\chi(p) = S(\\text{average state}) - \\tfrac12 S(\\rho_0(p)) - \\tfrac12 S(\\rho_+(p)) = 0.75494 - 0.5\\,(0.46900) - 0.5\\,(0.46900) = 0.75494 - 0.46900$.",
    nearMisses: [
      { value: 0.75494, tolerance: 0.002, feedback: "That is S of the average state alone. Part of it is each individual output's own noise-induced mixedness, which the Holevo quantity subtracts off." },
      { value: 0.469, tolerance: 0.002, feedback: "That is the average individual output entropy. It is the quantity being subtracted, not the result." },
      { value: 0.531, tolerance: 0.003, feedback: "0.531 is 1 − 0.469, which would be the answer if the average state were maximally mixed. It is not: the two input states are non-orthogonal (their Bloch vectors are at right angles rather than opposite), so $S(\\text{avg})$ falls short of 1 bit." },
    ],
  },
  hints: [
    { text: "The Holevo quantity is $\\chi = S\\big(\\sum_i p_i \\rho_i\\big) - \\sum_i p_i S(\\rho_i)$, the entropy of the average state minus the (probability-weighted) average of the individual entropies." },
    { text: "Here both individual output entropies are equal (0.46900 bits each), so their weighted average is just 0.46900 bits." },
    { text: "$\\chi(0.2) = 0.75494 - 0.46900$." },
  ],
  solution: {
    steps: [
      { description: "By definition, $\\chi = S(\\rho_{\\text{avg}}) - \\tfrac12 S(\\rho_0(p)) - \\tfrac12 S(\\rho_+(p))$." },
      { description: "Both individual terms are equal here (0.46900 bits each), so the weighted average of the individual entropies is also $0.46900$." },
      { description: "$\\chi(0.2) = 0.75494 - 0.46900 = 0.28594$ bits." },
    ],
    finalAnswer: "$\\chi(0.2) \\approx 0.2859$ bits.",
  },
  explanation: {
    correctIdea:
      "The Holevo quantity subtracts the noise's own contribution to the individual output states' mixedness from the total spread of the ensemble's average state. What is left over is an upper limit on what measuring the output can tell you about which state was sent.",
    whyCorrect:
      "This matches the capstone's computed curve: $\\chi$ falls from about 0.601 bits at $p = 0$ (noiseless, but still capped below 1 bit since $|0\\rangle$ and $|+\\rangle$ are non-orthogonal) through 0.286 bits at $p = 0.2$, and continues toward 0 at $p = 1$, since more depolarizing noise both raises each individual output's entropy and pulls the average state's entropy toward, but never below, that same value.",
    whyWrong: [
      "Using 1 - 0.46900 = 0.531 confuses this ensemble's $\\chi$ with the true single-letter classical capacity $C(p)$, which is achieved by an orthogonal ensemble instead (a different, larger number at the same $p$, per the lesson's King's-theorem note).",
      "Using $S(\\text{avg})$ alone (0.75494) as the answer ignores that part of the average state's entropy is just each individual output's own noise-induced mixedness, not label-distinguishing signal.",
    ],
  },
};
