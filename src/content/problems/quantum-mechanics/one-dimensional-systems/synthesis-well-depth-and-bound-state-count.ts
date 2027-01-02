import type { ConceptualProblem } from "@/lib/problems/types";

export const synthesisWellDepthAndBoundStateCount: ConceptualProblem = {
  meta: {
    slug: "synthesis-well-depth-and-bound-state-count",
    title: "Well Depth and Bound-State Count",
    course: "one-dimensional-systems",
    lesson: "quantum-mechanics/one-dimensional-systems/one-dimensional-systems-challenge",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["synthesis", "finite-square-well"],
    prerequisites: ["quantum-mechanics/one-dimensional-systems/one-dimensional-systems-challenge"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Using the graphical picture (growing quarter-circle vs. fixed tangent/cotangent branches), explain in one or two sentences what happens to a finite well's number of bound states as $V_0 \\to \\infty$, and connect this to the infinite well.",
    placeholder: "Explain what happens as V₀ grows without bound...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["more and more branches", "more branches", "more crossings", "additional crossings", "unboundedly many crossings", "number of bound states grows without bound", "grows without bound", "without limit", "unbounded", "arbitrarily many", "more bound states", "keeps growing", "more states", "more levels", "no upper limit", "more intersections", "more and more", "crosses every branch", "keeps adding", "infinitely many bound states", "infinitely many states", "infinitly many", "infinite number", "states goes to infinity", "states go to infinity", "states increase", "endlessly", "ever more", "number goes up", "number increases", "goes up without", "infinitely numerous", "diverges", "hits every branch", "with no end"],
        missingFeedback:
          "Say what happens to the quarter-circle as $V_0$ is increased, and what that does to the number of places it meets the fixed branches.",
      },
      {
        phrases: [
          "approaches the infinite well",
          "recovers the infinite ladder",
          "infinite ladder",
          "endless spectrum",
          "infinitely many levels",
          "in the limit",
          "recovers",
          "matches the infinite",
          "becomes the infinite well",
          "becomes the infinite square well",
          "infinite square well",
          "like the infinite well",
          "get the infinite well",
          "like infinite well",
          "into the infinite well",
          "particle in a box",
          "infinite well", "infinite potential well", "like the box", "matches the box", "box with unbreakable",
          "the box",
        ],
        missingFeedback:
          "You have the growth in count. Now close the loop: name the idealization that V₀ → ∞ turns the well into, and check that its level structure is what an ever-growing count of crossings must reproduce.",
      },
    ],
    incorrectFeedback: "A common first answer is that the well holds more states when it is deeper, which is the observation, not the argument. Use the graph: one curve's size is set by $V_0$ and the other family is fixed. Say what happens to the count of intersections as the first grows, and what already-known system the endpoint of that process is.",
    modelAnswers: [
      "As V0 grows the quarter-circle's radius grows with it, so it sweeps past more and more branches and picks up additional crossings without limit. The number of bound states grows without bound, which is exactly the infinite well's endless ladder in the limit.",
      "A bigger V0 means a bigger quarter-circle, so there are more crossings and therefore arbitrarily many bound states. In the limit you recover the infinite square well with infinitely many levels.",
    ],
  },
  hints: [
    { text: "Two things are plotted. Which of them changes when you make the well deeper, and which is fixed by the well's width alone?" },
    { text: "The fixed family repeats along the axis forever. Ask how far along that axis the other curve reaches when $V_0$ is enormous." },
    { text: "Each intersection is one state. Count them for a modest $V_0$, then for one a hundred times deeper, and say what the sequence of counts is heading towards." },
  ],
  solution: {
    steps: [
      { description: "As $V_0\\to\\infty$, the quarter-circle's radius $\\sqrt{2V_0}$ grows without bound, eventually sweeping past every tangent and cotangent branch, however far out." },
      { description: "The number of bound states therefore grows without bound too, consistent with the infinite well (the $V_0\\to\\infty$ limit) having infinitely many bound states." },
    ],
    finalAnswer: "As $V_0$ grows, the quarter-circle sweeps past more and more branches, so the number of bound states grows without bound, consistent with the infinite well's endless ladder as the $V_0 \\to \\infty$ limiting case.",
  },
  explanation: {
    correctIdea: "The finite well's bound-state count climbs one state at a time, from exactly one (very shallow) toward infinitely many (the infinite-well limit).",
    whyCorrect: "This is a consistency check between this course's numerical treatment and Wave Mechanics' closed-form infinite well.",
    whyWrong: ["Assuming the bound-state count saturates at some finite maximum misses that there's no upper bound on $V_{0}$, and hence no upper bound on how many branches the quarter-circle can eventually cross."],
  },
};
