import type { ConceptualProblem } from "@/lib/problems/types";

export const whyFiniteWellAlwaysBinds: ConceptualProblem = {
  meta: {
    slug: "why-finite-well-always-binds",
    title: "Can a 1D Well Be Too Shallow to Bind?",
    course: "one-dimensional-systems",
    lesson: "quantum-mechanics/one-dimensional-systems/solving-the-finite-well-numerically",
    difficulty: "advanced",
    estimatedMinutes: 7,
    problemType: "conceptual",
    tags: ["finite-square-well"],
    prerequisites: ["quantum-mechanics/one-dimensional-systems/solving-the-finite-well-numerically"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Using the graphical picture (tangent curve vs. quarter-circle), can a 1D finite well be made so shallow that it has no bound state at all? Answer in one or two sentences, with the reason.",
    placeholder: "Explain why at least one bound state always exists...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["starts at the origin", "at the origin", "the origin", "both curves pass through k=0", "k=0", "k = 0", "at zero", "through zero", "start at zero", "both start", "both begin", "tangent curve begins at zero too", "starts below the quarter circle", "begins below the quarter circle", "starts lower than the quarter circle", "at 0", "from 0", "from zero", "through 0", "begins at zero", "circle starts above the tan", "circle starts higher", "starts below the circle", "starts at the bottom", "starts above the tan", "k equal zero", "starts in the corner"],
        missingFeedback:
          "Compare the two curves right at the left-hand end of the first branch. Say where each of them begins, and which one is above the other there.",
      },
      {
        phrases: ["always crosses", "must cross", "must intersect", "always intersect", "no matter how small the quarter-circle", "by continuity", "guaranteed", "at least one crossing", "diverges", "intermediate value", "has to cross", "have to cross", "forces a crossing", "forces them to cross", "ends above the quarter circle", "always a crossing", "allways a crossing", "always one crossing", "always an intersection", "always one intersection", "still cross", "still intersect", "still hits", "always hits", "cuts it", "bump into", "ends below it", "must end above", "must meet", "always meet", "always cross", "always one", "at least once", "become bigger than", "solution must exist", "never disappears", "has a zero", "changes sign", "still meet", "always a solution", "end of the branch it is above"],
        missingFeedback:
          "You have the two curves lined up at the left edge. The conclusion is still missing: follow the tangent branch to the right and say what it does before the branch ends, and what that forces about the two curves.",
      },
    ],
    incorrectFeedback: "A common first answer appeals to the well being deep enough, or to the first state 'always existing'. Neither is an argument. Put the two curves on the same axes and look only at the far-left edge, where both are small, and then at the right-hand end of the first tangent branch.",
    modelAnswers: [
      "Both curves pass through k=0: the tangent branch starts at the origin, below the quarter-circle. At the right-hand end of the first branch the tangent has either diverged to infinity or the quarter-circle has fallen to zero, and either way the tangent is now above it, so by continuity the two must cross somewhere in between, however shallow the well is.",
      "At zero the tangent curve begins at zero too, underneath the quarter-circle, and by the end of the first branch it is above it, whether it has shot off to infinity or the circle has dropped to zero first. Something continuous going from below to above is guaranteed to cross, so there is always at least one crossing.",
    ],
  },
  hints: [
    { text: "Both curves are functions of k on the same axes. Evaluate each of them at the left-hand edge of the domain and compare the two values." },
    { text: "Now walk k to the right along the first tangent branch to its right-hand end: either where the tangent blows up or where the quarter-circle reaches zero, whichever comes first. Where is the left-hand side relative to the quarter-circle there?" },
    { text: "One curve sits below the other at the left edge and above it at the right, and neither has a break in between. Say what that forces, and notice that the well's depth was never used." },
  ],
  solution: {
    steps: [
      { description: "At $k=0^+$, $k\\tan(ka)\\to0$ while $\\kappa(0)=\\sqrt{2V_0}>0$, so the tangent curve starts below the quarter-circle." },
      { description: "At the right end of the first branch there are two cases. If $\\pi/(2a)<\\sqrt{2V_0}$, the tangent diverges first, $k\\tan(ka)\\to\\infty$, and exceeds the finite quarter-circle. If $\\sqrt{2V_0}<\\pi/(2a)$, the quarter-circle reaches zero first, $\\kappa\\to0^+$, while $k\\tan(ka)$ is still a positive finite number. Either way the tangent curve ends above the quarter-circle, so by continuity the two must cross somewhere in between, however small $V_0$ (and hence the quarter-circle's radius) is." },
    ],
    finalAnswer: "The tangent curve starts below the quarter-circle at $k = 0$. At the right end of the first branch it is above the quarter-circle, either because it has diverged to infinity (deeper wells) or because the quarter-circle has fallen to zero first (shallow wells), so continuity forces a crossing in between, regardless of how shallow the well is.",
  },
  explanation: {
    correctIdea: "Every 1D finite well holds at least one bound state, whatever its depth and width.",
    whyCorrect: "The argument used only continuity and the endpoint behaviors, never a specific numeric value of $V_{0}$ or a.",
    whyWrong: ["Assuming a shallow enough well might bind nothing at all is a common misconception. The guarantee does not reach three dimensions, where a sufficiently shallow well binds nothing. It does still hold in two."],
  },
};
