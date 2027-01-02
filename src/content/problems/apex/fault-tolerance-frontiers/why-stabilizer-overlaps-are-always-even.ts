import type { ConceptualProblem } from "@/lib/problems/types";

export const whyStabilizerOverlapsAreAlwaysEven: ConceptualProblem = {
  meta: {
    slug: "why-stabilizer-overlaps-are-always-even",
    title: "Why Every X/Z Stabilizer Pair Shares an Even Number of Qubits",
    course: "fault-tolerance-frontiers",
    lesson: "apex/fault-tolerance-frontiers/surface-codes-in-depth",
    difficulty: "master",
    estimatedMinutes: 7,
    problemType: "conceptual",
    tags: ["surface-codes", "css-codes", "commutation"],
    prerequisites: [
      "apex/fault-tolerance-frontiers/surface-codes-in-depth",
      "quantum-mastery/quantum-information-theory/css-codes-and-the-general-stabilizer-formalism",
    ],
  },
  question: {
    type: "conceptual",
    prompt:
      "Surface Codes in Depth verified that bulk X-stabilizer $x_B$ ($q_4,q_5,q_2,q_7$) and bulk Z-stabilizer $z_C$ ($q_6,q_7,q_4,q_9$) share exactly 2 qubits ($q_4,q_7$) and therefore commute. Stabilizers $x_E$ ($q_9,q_{10},q_7,q_{12}$) and $z_D$ ($q_7,q_8,q_5,q_{10}$) also share exactly 2 qubits ($q_7,q_{10}$). Using the lattice's geometry (an X-stabilizer sits on a face, a Z-stabilizer sits on a vertex, and the qubits are the edges between them), explain why an X-stabilizer and a Z-stabilizer anywhere in the surface code can only ever share 0 or 2 qubits, never 1 or 3, so that every such pair is guaranteed to commute.",
    placeholder: "Think about the face's boundary as a closed loop drawn on the lattice. How many of that loop's edges can touch one specific vertex?",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "closed loop",
          "closed cycle",
          "boundary loop",
          "boundary is a loop",
          "cycle of edges",
          "enters and exits",
          "enter and exit",
          "enters and leaves",
          "passes through",
          "no loose end",
          "cannot end at",
          "a loop cant", "a loop cannot", "a loop goes", "make a loop", "makes a loop", "form a loop","goes in and out", "go in and out", "sides that meet", "coming in", "edges of the face meet", "of the plaquette","edges touching the vertex", "one to leave", "one going out", "degree 2", "degree two", "dangling",
          "is a cycle",
          "a cycle passing",
          "boundary of a face",
          "boundary of the face",
          "face boundary",
          "corner",
          "goes into a vertex",
          "in and out",
          "one edge in",
          "has to come out", "closed walk", "in a ring", "one before and one after", "one in one out",
        ],
        missingFeedback:
          "The parity conclusion is there, but not what forces it. The tempting answer is 'the four edges just happen to pair up.' They do not happen to: a face's edges form a single circuit with no free ends, and that is a fact about the drawing, not a coincidence. Say what a circuit with no free ends must do at any vertex it reaches.",
      },
      {
        phrases: ["even", "0 or 2", "2 or 0", "zero or two", "even number", "two edges", "two qubits", "2 edges", "2 qubits", "two sides", "2 sides", "two of its", "come in pairs", "never 1 or 3", "so 2","one or three is impossible", "one edge to arrive", "no odd", "never odd", "0 or 2"],
        missingFeedback:
          "The geometry only sets up the argument. The conclusion is arithmetic: state what it forces about how many qubits the two checks can share, and why that parity is what makes them commute.",
      },
    ],
    incorrectFeedback:
      "The usual wrong answer appeals to the code's construction rather than to the picture. Commutation is not something CSS codes are handed; it is something the lattice geometry forces. Draw the four edges around one face, pick a single vertex sitting on it, and count how many of that face's edges can meet there. The count you get is the whole argument.",
    modelAnswers: [
      "The face's boundary is a closed loop of edges. A loop that reaches a vertex has to leave it again, so it uses two edges there, and if it never reaches that vertex it uses none. So the overlap is 0 or 2, always an even number, and the two stabilizers commute.",
      "Think of the X-stabilizer as a closed cycle of edges around a face. At any vertex the cycle either passes through, using two edges, or misses it entirely. There is no way to end at a vertex with a single loose end, so the number of shared qubits is even.",
    ],
  },
  hints: [
    { text: "An X-stabilizer's qubits are exactly the edges bounding one face; a Z-stabilizer's qubits are exactly the edges touching one vertex." },
    { text: "The face's boundary edges form a single closed loop drawn on the lattice. Ask: how many of that loop's edges can meet at one particular vertex?" },
    { text: "A closed loop either misses a given vertex entirely or passes through it, and passing through always uses an entering edge and a distinct exiting edge." },
  ],
  solution: {
    steps: [
      { description: "An X-stabilizer (face) is bounded by a closed loop of edges (its qubits); a Z-stabilizer (vertex) is the qubits (edges) meeting at one point." },
      { description: "If the vertex lies strictly inside or outside the face's boundary loop, none of the face's edges touch it: 0 shared qubits." },
      { description: "If the vertex lies exactly on the face's boundary, the closed loop must both enter and leave through it, using exactly 2 of the loop's edges there: 2 shared qubits." },
      { description: "A count of exactly 1 would require the loop to have a loose end at that vertex, impossible for a closed boundary loop. So the overlap is always 0 or 2, both even, and by the binary dot-product commutation rule (proved in CSS Codes and the General Stabilizer Formalism), X and Z always commute." },
      { description: "The weight-3 boundary faces need one extra sentence, and they get the same answer. Their edge set is an open path rather than a closed loop, so it does have two loose ends, but a face is truncated precisely where the lattice runs out: the vertices those loose ends reach lie off the patch and carry no $Z$-stabilizer. Against every vertex that is a stabilizer, the path still enters and leaves, and the overlap is even. Checking the lesson's own patch confirms it: all 36 $X/Z$ generator pairs overlap in 0 or 2 qubits." },
    ],
    finalAnswer: "0 or 2 shared qubits, always even, because a face's boundary is a closed loop that can only pass fully through a vertex (using 2 edges) or miss it (0 edges). It can never touch a vertex with a single loose end.",
  },
  explanation: {
    correctIdea: "The surface code's commutation guarantee is not a coincidence of the small patch checked by hand. It is forced by the topology of faces and vertices on any planar lattice, so it holds at every stabilizer pair, at every distance d.",
    whyCorrect: "This is the geometric reason underneath the same algebraic fact CSS Codes and the General Stabilizer Formalism proved via the binary dot product $g\\cdot h\\bmod  2$: here, 'g·$h$ is even' becomes 'a closed loop meets a point an even number of times,' the topological version of the same statement.",
    whyWrong: ["Assuming the even-overlap property only holds for the specific bulk pairs checked by hand in the lesson misses that it's a structural guarantee of the vertex/face lattice geometry itself, true for every stabilizer pair including boundary (weight-3) ones."],
  },
};
