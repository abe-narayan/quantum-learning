import type { ConceptualProblem } from "@/lib/problems/types";

export const whyHCommutesWithLz: ConceptualProblem = {
  meta: {
    slug: "why-h-commutes-with-lz",
    title: "Why the Full Hamiltonian Commutes With Lz",
    course: "the-hydrogen-atom",
    lesson: "quantum-mechanics/the-hydrogen-atom/central-potentials",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["central-potential", "conceptual"],
    prerequisites: ["quantum-mechanics/the-hydrogen-atom/central-potentials"],
  },
  question: {
    type: "conceptual",
    prompt: "$H = p^2/2m + V(r)$ has two pieces. Explain why each piece separately commutes with $L_z$, rather than just asserting the sum does.",
    placeholder: "The kinetic term commutes with Lz because... The potential term commutes with Lz because...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["kinetic", "p squared", "momentum", "p^2", "px^2", "neither p^2", "neither p squared","length of p", "speed", "how fast", "moving energy","motion energy", "laplacian"],
        missingFeedback:
          "The Hamiltonian has two pieces and the argument has to cover both separately. Start with the first one and say why turning the coordinate frame leaves it alone.",
      },
      {
        phrases: ["potential", "V(r)", "depends only on r", "distance", "depends on r", "radius", "force field", "how far", "of r only", "only r", "nor r", "only about lengths"],
        missingFeedback:
          "You have one piece. Now do the other: say what it depends on, and why that dependence is blind to a rotation.",
      },
      {
        phrases: ["generates rotation", "rotation about z", "preserves", "generator of rotation", "generator of the rotation", "d/dphi", "∂/∂φ", "lz rotates", "is what rotates", "rotations leave", "about z", "rotation generator", "rotationally invariant", "rotation invariant", "rotationally symmetric", "spherically symmetric", "spherical symmetry", "rotational scalar", "is a scalar", "preferred direction", "invariance", "unchanged by rotation", "not change with rotation", "not change under rotation", "rotation not change", "same after rotation", "look same after", "same in every direction", "turning it does nothing", "turning does nothing", "turning it changes nothing", "turning changes nothing", "not care which way", "changes neither", "neither part cares", "stays the same", "rotations keep", "keep lengths", "not change lengths", "no phi", "no angle dependence", "angle derivative", "derive the angle", "angle phi", "look exactly the same", "look the same"],
        anchors: {
          "∂/∂φ": "The derivative written in symbols strips to nothing, so it is matched raw. It is the form of L_z a student types with unicode.",
        },
        missingFeedback:
          "You have said both pieces are unmoved by turning the frame. Now connect that to the operator in question: say what Lz has to do with turning things, which is what converts invariance into a vanishing commutator.",
      },
    ],
    incorrectFeedback: "'H as a whole is unchanged by rotations' is the sum-level claim the question asks you to unpack. Use $[A, B+C] = [A,B] + [A,C]$, then handle the two summands one at a time, giving each its own reason.",
    partialFeedback: "Address both pieces explicitly, since commutation with a sum requires commutation with each term.",
    modelAnswers: [
      "The kinetic term is built from p squared, which is rotationally invariant: turning the frame does not change it. The potential V(r) depends only on r, the distance from the origin, so a rotation about z leaves it alone too. Lz generates rotation about z, so each piece separately commutes with it, and hence so does the sum.",
      "Both pieces are rotationally symmetric on their own. The momentum-squared operator is unchanged under any rotation, and the potential depends only on distance, so neither notices a rotation about z, which is exactly what Lz generates.",
    ],
  },
  hints: [
    { text: "A commutator with a sum splits into a sum of commutators. Write that identity down and apply it to H." },
    { text: "Take the second piece first. It is a function of one scalar quantity; ask whether turning the system around the z axis changes that quantity." },
    { text: "Now the first piece. It is built from the three components of $p$ in the same symmetric way that $r^2$ is built from the three coordinates, so ask what a turn does to it." },
  ],
  solution: {
    steps: [
      { description: "$[L_z, A+B] = [L_z,A] + [L_z,B]$, so each piece of $H$ must be checked separately." },
      { description: "$V(r)$ depends only on distance $r$, and rotation about any axis preserves distance from the origin, so $[L_z, V(r)] = 0$." },
      { description: "$p^{2} = p_x^2+p_y^2+p_z^2$ is built the same rotationally-symmetric way from momentum as $r^{2}$ is from position, so rotation preserves it too: $[L_z,p^{2}] = 0$." },
      { description: "Both pieces commute with $L_z$ individually, so their sum H does too." },
    ],
    finalAnswer: "Both $p^2/2m$ and $V(r)$ are individually rotationally invariant, so each commutes with Lz (which generates rotation), and hence so does their sum H.",
  },
  explanation: {
    correctIdea: "The kinetic term is rotationally invariant and the potential depends only on distance, so each commutes with $L_z$, which generates rotation about $z$.",
    whyCorrect: "$L_z$ generates rotations about the $z$ axis, and both terms of H are unchanged by such a rotation. The potential $V(r)$ depends only on distance. The kinetic term $p^{2}/2m$ splits in spherical coordinates into a radial part plus $L^{2}/2mr^{2}$, and $L^{2}$ commutes with each of its own components, $L_z$ included.",
    whyWrong: ["Asserting '$[H,L_z]=0$ because $H$ is the energy and energy is conserved' skips the mechanism and does not generalize to explaining why $L^2$ also commutes."],
  },
};
