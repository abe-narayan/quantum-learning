import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const capstoneClassifyRcsClaimMc: MultipleChoiceProblem = {
  meta: {
    slug: "capstone-classify-rcs-claim-mc",
    title: "Classifying a Random Circuit Sampling Claim",
    course: "quantum-complexity-theory",
    lesson: "apex/quantum-complexity-theory/capstone-what-we-know-and-dont",
    difficulty: "master",
    estimatedMinutes: 7,
    problemType: "multiple-choice",
    tags: ["complexity-theory", "quantum-supremacy", "random-circuit-sampling", "claim-evaluation"],
    prerequisites: ["apex/quantum-complexity-theory/capstone-what-we-know-and-dont"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "A press release states: 'Our random circuit sampling experiment proves that quantum computers are unconditionally more powerful than classical computers.' Using the three-tier framework (Tier 1 proven theorem, Tier 2 strongly-evidenced conjecture, Tier 3 open question), which is the most precise assessment?",
    options: [
      {
        id: "a",
        text: "Strong evidence for a Tier 2 conjecture about one engineered sampling task, conditional on two unproven complexity assumptions",
      },
      {
        id: "b",
        text: "A Tier 1 result for this one task: the sampling separation is proven, though it does not extend to problems anyone wanted solved",
      },
      {
        id: "c",
        text: "A Tier 2 conjecture about quantum computing in general, since a separation on one engineered task evidences separation broadly",
      },
      {
        id: "d",
        text: "A Tier 3 open question, since improved classical simulations have contested the runtime margin the experiment originally claimed",
      },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Look again at the tier. The classical-hardness argument for this sampling task is conditional on the polynomial hierarchy not collapsing and on average-case hardness of the output probabilities, so nothing in it is unconditionally proven, even for this one task.",
      c: "Look again at how wide the claim is. The hardness argument is built around this particular circuit family, chosen for that property; nothing in it carries over to a task anyone wanted the answer to, let alone to quantum computing in general.",
      d: "A contested runtime margin is ordinary self-correction, and it lowers confidence in one number rather than emptying the evidence. Tier 3 is for questions with no strong evidence either way, which is not this one.",
    },
    defaultIncorrectFeedback:
      "Two things have to come out right at once: which tier the underlying claim belongs in, and how wide the claim is. Getting one and missing the other is not the most precise assessment.",
  },
  hints: [
    { text: "Is this claim a mathematical proof (Tier 1), a conjecture with stated evidence (Tier 2), or an open question (Tier 3)?" },
    { text: "What specific, named theoretical assumptions does random circuit sampling's classical-hardness argument rest on?" },
    { text: "Two things have to be right at once here: the tier the claim belongs in, and how wide the claim is. An answer that lands one and misses the other is not the best assessment." },
  ],
  solution: {
    steps: [
      { description: "Random circuit sampling's classical hardness rests on a real, citable argument: if a classical computer could efficiently sample the same distribution exactly, the polynomial hierarchy would collapse to a finite level. Real devices sample only approximately, so the argument also assumes that computing output probabilities is hard on average. Both the non-collapse and the average-case hardness are unproven, if widely believed, assumptions." },
      { description: "This places the underlying theoretical claim in Tier 2 (strongly-evidenced conjecture), not Tier 1 (proven theorem): the experiment is empirical evidence consistent with the conjecture, for one specific engineered task." },
      { description: "Subsequent classical algorithms narrowing or contesting specific instances' hardness margins are a normal part of testing a Tier 2 claim, not evidence the whole enterprise is invalid." },
    ],
    finalAnswer: "Strong empirical evidence for a Tier 2 conjecture on one engineered task, resting on the polynomial hierarchy not collapsing and on average-case hardness, and not an unconditional proof.",
  },
  explanation: {
    correctIdea:
      "The case that this sampling is classically hard rests on two unproven assumptions and covers only this circuit family, so the experiment is strong evidence about one task and not a proof.",
    whyCorrect:
      "The Tier 2 reading names the conjecture at stake, names the real theoretical basis for it (the polynomial hierarchy not collapsing, plus average-case hardness), and declines to call the experiment an unconditional proof, as the capstone's worked example does.",
    whyWrong: [
      { optionId: "b", text: "Reads a conditional separation as an unconditional one. The hardness argument itself assumes that the polynomial hierarchy does not collapse and that output probabilities are hard on average, neither of which anybody has established." },
      { optionId: "c", text: "Generalises past the evidence. The circuit family was engineered for hardness, and the argument does not travel to tasks that were not." },
      { optionId: "d", text: "Confuses a contested margin with an absence of evidence. Improved classical simulation narrows a number; it does not return the question to open." },
    ],
  },
};
