import type { ConceptualProblem } from "@/lib/problems/types";

export const whyMoreIterationsIsntAlwaysBetter: ConceptualProblem = {
  meta: {
    slug: "why-more-iterations-isnt-always-better",
    title: "Why Running Extra Grover Iterations Can Hurt, Not Help",
    course: "quantum-algorithms-i",
    lesson: "quantum-computing/quantum-algorithms-i/grovers-algorithm-amplitude-amplification",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["grovers-algorithm"],
    prerequisites: ["quantum-computing/quantum-algorithms-i/grovers-algorithm-amplitude-amplification"],
  },
  question: {
    type: "conceptual",
    prompt: "Using the closed-form success probability $\\sin^2((2k+1)\\theta)$, explain why running significantly more iterations than the optimal count can make Grover's algorithm perform worse, not better.",
    placeholder: "Think about how the success probability behaves as k keeps growing...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      // "sin(" and "sin²" both strip to "sin", which the validator finds inside
      // "using", so "Using more iterations drops the probability" used to grade
      // as fully correct. "sin^2" is no cure: the prompt supplies it, so naming
      // it says nothing about the shape.
      {
        phrases: ["periodic", "oscillat", "sine function", "sine curve", "a sine", "sinusoid", "after pi/2", "after π/2", "past π/2", "past pi/2", "beyond π/2", "beyond pi/2", "past 90", "comes back around", "wraps around", "cycles", "repeats", "up and down", "sinusoidal", "trigonometric", "wave", "rotat", "sine", "angle passes", "passes pi/2", "passes π/2", "passes 90", "half pi", "angle keeps growing", "angle is growing", "angle grows", "angle gets bigger", "angle is bigger", "turns it a", "turns the state", "turn too far", "swing", "up and then", "going up and after", "not monotonic"],
        missingFeedback:
          "Say what it is about the closed form that makes the probability fall off: what kind of function is being evaluated at an argument that keeps growing?",
      },
      {
        phrases: ["decreas", "goes back down", "go back down", "comes back down", "back toward", "overshoot", "gets worse", "drops", "falls", "shrinks", "moves away", "away from the marked", "past the answer", "past the target", "past the marked", "past the optim", "turns it away", "away from", "smaller", "lower", "goes down", "comes down", "back down", "past the peak", "past the top", "past the good", "reducing", "starts coming back", "pointing away", "going down", "near zero", "toward zero", "towards zero", "back to zero", "back to 0", "close to zero", "become small", "becomes small", "gets small", "dropping", "turns around", "goes far", "passes the target", "leaves it"],
        missingFeedback:
          "Now say what the shape of that function means for the state itself once you run well past the optimal count.",
      },
    ],
    incorrectFeedback: "The closed form is a familiar trig function of the iteration count. Ask what that function does when its argument keeps growing, instead of assuming it climbs forever.",
    partialFeedback: "Now describe the shape of the curve: does it flatten out at the top, or come down the other side?",
    modelAnswers: [
      "sin^2 is periodic, not increasing forever. Once the argument goes past pi/2 the value starts to decrease again, so extra iterations rotate the state away from the marked item and the success probability drops.",
      "Each iteration is a fixed rotation, and the success probability follows a sine curve. Past the optimal count you overshoot and go back down, so more iterations actually makes it worse.",
    ],
  },
  hints: [
    { text: "Sketch the success probability against the total angle turned. What shape is the curve?" },
    { text: "Mark where the optimal iteration count lands on that curve. What is immediately to the right of the mark?" },
    { text: "Each further iteration advances the angle by the same fixed amount. Follow the curve past the mark and say what the probability does." },
  ],
  solution: {
    steps: [
      { description: "$\\sin^2((2k+1)\\theta)$ is a periodic function of $k$, peaking at 1 when $(2k+1)\\theta \\approx \\pi/2$." },
      { description: "Continuing to increase $k$ pushes the angle past $\\pi/2$, where $\\sin^2$ decreases back toward 0." },
      { description: "So extra iterations past the optimum move the state past the 'closest to marked' point and back away from it." },
    ],
    finalAnswer: "Because $\\sin^2$ is periodic, not monotonically increasing. Past the optimal angle, more iterations rotate the state away from the marked item, not toward it.",
  },
  explanation: {
    correctIdea: "Each Grover iteration is a fixed-angle rotation, and rotations overshoot a target just like in ordinary geometry.",
    whyCorrect: "This explains the mechanism behind 'more iterations isn't always better', beyond the observation itself.",
    whyWrong: ["Assuming success probability plateaus at its peak misunderstands that it's a smooth periodic function, actively decreasing past the optimum, not flattening out."],
  },
};
