import type { ConceptualProblem } from "@/lib/problems/types";

export const whyRxNeedsFullTurnOnOne: ConceptualProblem = {
  meta: {
    slug: "why-rx-needs-full-turn-on-one",
    title: "Rx(θ) Bringing |1⟩ Back to Its Start",
    course: "qubits-and-quantum-states",
    lesson: "quantum-computing/qubits-and-quantum-states/single-qubit-rotations",
    difficulty: "advanced",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["rotations", "rx", "bloch-sphere"],
    prerequisites: ["quantum-computing/qubits-and-quantum-states/single-qubit-rotations"],
  },
  question: {
    type: "conceptual",
    prompt:
      "$|1\\rangle$, the south pole, is fixed by $R_z$ for any angle, but not by $R_x$. Explain geometrically why $R_x(\\theta)|1\\rangle$ needs a full $\\theta = 2\\pi$ before it returns to the same Bloch point as $|1\\rangle$. Why can no smaller angle work?",
    placeholder: "Where does |1⟩ sit relative to the x-axis, and what shape does it trace under Rx?",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["not on the x-axis", "off the x-axis", "off axis", "off-axis", "perpendicular", "not on the rotation axis", "not the rotation axis", "z-axis", "z axis", "different axis", "away from the axis", "at right angles", "orthogonal to the x", "not along the x", "not aligned", "does not lie on", "doesn t lie on", "not lying on", "not on the axis", "off the rotation axis", "1 is not on it", "pole is off", "great circle", "90 degrees from", "90 degrees away", "along z", "isnt on the axis", "isnt on the x axis", "only points on the x axis", "only points on the axis", "bottom", "goes sideways", "spinning stick", "not an eigenstate", "orthogonal", "not lie on", "is vertical", "on the rim", "goes down to up", "through the north pole", "on |0>", "south pole goes", "arrow really swings", "every angle short of"],
        missingFeedback:
          "Say where $|1\\rangle$ sits relative to the axis Rx turns about. That position is why it moves at all.",
      },
      // Bare "2π" strips to the token "2", which matched any answer containing
      // the digit 2. Each phrase below pairs the angle with a word.
      {
        phrases: ["full circle", "2pi", "2π rotation", "2π about", "complete revolution", "complete circle", "full turn", "full rotation", "360", "traces a whole circle", "closes only after a whole turn", "whole circle", "entire circle", "full revolution", "whole revolution", "360 degrees", "all the way around", "all the way round", "whole loop", "complete rotation", "2 pi", "all the way", "big loop", "big circle", "whole lap", "whole round", "one whole", "full spin", "period 2 pi", "only at 2 pi", "other half too", "goes round", "go round", "have to go 360", "has to go 360"],
        missingFeedback:
          "You have said where the point sits. Now describe the path it follows under Rx, and say how much of that path has to be covered before it lands back where it began.",
      },
    ],
    incorrectFeedback: "Start with where $|1\\rangle$ actually sits on the sphere relative to the $x$-axis, then think about what path it traces under a rotation about that axis.",
    partialFeedback: "Now explain why a point that does not sit on the line being turned about has to go all the way round before it comes home.",
    modelAnswers: [
      "|1> sits on the z-axis, not on the x-axis, so it is not on the rotation axis. Under Rx it traces a whole circle around the x-axis, and a circle only closes back on itself after a complete revolution, so nothing smaller than 2pi brings it back.",
      "Only points on the rotation axis stay put. |1> is off the x-axis, so Rx sweeps it around a full circle; any angle less than a full turn leaves it somewhere else on that circle.",
    ],
  },
  hints: [
    { text: "Locate $|1\\rangle$ on the sphere and locate the axis Rx turns about. Are they the same line?" },
    { text: "A rotation fixes exactly the points lying on its own axis. Everything else traces something as the angle grows. What shape?" },
    { text: "Follow $|1\\rangle$ along that shape. At which angle does it first arrive back where it started, and why can no smaller angle do it?" },
  ],
  solution: {
    steps: [
      { description: "$|1\\rangle$ sits on the $z$-axis (the south pole), which is perpendicular to, not aligned with, the $x$-axis." },
      { description: "Under $R_x(\\theta)$, a point not on the $x$-axis traces a circle around that axis as $\\theta$ varies." },
      { description: "Like any point moving uniformly around a circle, it returns to its starting position only after a full $2\\pi$ sweep, and no smaller positive angle brings it back." },
    ],
    finalAnswer: "$\\theta = 2\\pi$ is the smallest positive angle, because $|1\\rangle$ is off the $x$-axis and traces a full circle under Rx, only closing back on itself after a complete revolution.",
  },
  explanation: {
    correctIdea: "Only points sitting exactly on a rotation's own axis are fixed by that rotation; every other point traces a circle and needs a full $2\\pi$ to return.",
    whyCorrect: "This is the same reasoning Rz's effect on $\\theta$ used, applied to a different axis: $|1\\rangle$ is fixed by Rz (it's on the $z$-axis) but not by Rx (it isn't on the $x$-axis).",
    whyWrong: [
      "Assuming any rotation returns a point to itself after $\\pi$, because X, Y and Z each square to the identity. Each of those gates is already a $\\pi$ turn, so squaring one makes two of them: that is $2\\pi$, not $\\pi$.",
      "Confusing 'fixed by the rotation' with 'moved, then eventually returning'. Under Rx, $|1\\rangle$ is the second case.",
    ],
  },
};
