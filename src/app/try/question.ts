/**
 * The third-magnet question of the first lesson (what-is-a-qubit.mdx), for a
 * reader who has not read what comes before it. A test holds the answers and
 * the explanation to the lesson.
 */
export const ATOMS = {
  setup: "Silver atoms go through three magnets. The first splits them into up and down: keep the ups. The second splits those into left and right: keep the lefts.",
  question: "The last magnet measures up or down again. What comes out?",
  options: [
    { label: "All up", value: "allup", up: 1 },
    { label: "Mostly up", value: "mostly", up: 0.9 },
    { label: "Half up, half down", value: "half", up: 0.5 },
    { label: "All down", value: "alldown", up: 0 },
  ],
  explanation:
    "The vertical answer you sorted for is gone. Measuring along a different axis wiped it out, and better magnets won’t bring it back. Each atom now comes out up or down with equal chance.",
  next: "An ordinary bit can’t describe an atom like this. A qubit can, and lesson 1 shows how.",
};
