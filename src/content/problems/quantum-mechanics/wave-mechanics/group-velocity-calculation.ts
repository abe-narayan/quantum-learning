import type { NumericProblem } from "@/lib/problems/types";

export const groupVelocityCalculation: NumericProblem = {
  meta: {
    slug: "group-velocity-calculation",
    title: "Group Velocity of a Wave Packet",
    course: "wave-mechanics",
    lesson: "quantum-mechanics/wave-mechanics/free-particle-wave-packets",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["wave-packet", "group-velocity"],
    prerequisites: ["quantum-mechanics/wave-mechanics/free-particle-wave-packets"],
  },
  question: {
    type: "numeric",
    prompt: "A free-particle wave packet has average momentum $p_0 = 4$ and mass $m = 2$. Find its group velocity $v_g$ (natural units, $\\hbar = 1$).",
    inputHint: "a decimal",
  },
  answer: {
    type: "numeric",
    value: 2,
    tolerance: 0.01,
    incorrectFeedback: "The packet's center moves like a classical particle with the same momentum and mass. Check that your result has units of distance over time.",
    nearMisses: [
      { value: 8, feedback: "8 multiplies $p_{0}$ by $m$. A velocity comes from dividing momentum by mass." },
      { value: 0.5, feedback: "0.5 is $m/p_{0}$, the ratio inverted." },
      { value: 1, feedback: "1 is $p_{0}/2m$, the phase velocity $\\omega/k$ of a single wave. The packet's envelope moves at $d\\omega/dk$, which is twice as large." },
    ],
  },
  hints: [
    { text: "A wave packet's center travels at $d\\omega/dk$, and for a free particle the dispersion relation makes that the same thing a classical particle of this momentum would do." },
    { text: "Differentiate the free-particle dispersion $\\hbar\\omega=\\hbar^2k^2/2m$ with respect to $k$, or equivalently recall what momentum is in terms of mass and velocity." },
    { text: "Whatever you build from $p_0$ and $m$ must come out in units of distance over time. Only one of $p_0m$ and $p_0/m$ does." },
  ],
  solution: {
    steps: [{ description: "For a free particle $\\omega = \\hbar k^{2}/(2m)$, so $v_g = d\\omega/dk = \\hbar k_0/m = p_0/m = 4/2 = 2$." }],
    finalAnswer: "$v_g = 2$",
  },
  explanation: {
    correctIdea: "The group velocity of a free-particle wave packet equals the classical velocity $p_0/m$.",
    whyCorrect: "This follows directly from the free-particle dispersion relation $E(k)=\\hbar^2k^2/(2m)$.",
    whyWrong: ["Using $p_0 m$ instead of $p_0/m$ multiplies by the mass instead of dividing by it."],
  },
};
