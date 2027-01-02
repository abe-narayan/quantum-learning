import type { ConceptualProblem } from "@/lib/problems/types";

export const sStatesHaveNoCentrifugalBarrier: ConceptualProblem = {
  meta: {
    slug: "s-states-have-no-centrifugal-barrier",
    title: "The Centrifugal Term at l=0 and the Nucleus",
    course: "the-hydrogen-atom",
    lesson: "quantum-mechanics/the-hydrogen-atom/the-radial-equation",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "conceptual",
    tags: ["radial-equation", "centrifugal-term"],
    prerequisites: ["quantum-mechanics/the-hydrogen-atom/the-radial-equation"],
  },
  question: {
    type: "conceptual",
    prompt: "Explain why $V_{\\text{eff}}(r)$ reduces to exactly $V(r)$, with no centrifugal contribution at all, for $l = 0$ states, and what this implies about whether an $s$-state electron can be found at $r = 0$.",
    placeholder: "The centrifugal term is l(l+1)ħ²/2mr². For l=0...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["l(l+1)=0", "l(l+1) = 0", "0(0+1)", "coefficient vanishes", "coefficient is zero", "term vanishes", "vanishes identically", "vanishes entirely", "centrifugal term vanishes", "centrifugal term disappears", "drops out", "becomes zero", "evaluates to zero", "zero times one", "term is zero", "term equals zero", "multiplied by zero", "zero coefficient", "l(l+1) is zero", "l(l+1) vanishes", "barrier disappears", "no centrifugal barrier", "term disappears", "centrifugal term is zero", "0 times 1", "which is 0", "no angular momentum", "no centrifugal part", "barrier term vanishes", "there is no barrier", "term is gone", "multiply by zero", "multiply by 0", "times zero", "zero times anything", "0 x 1", "factor is 0", "factor is zero", "which is zero", "identically zero", "goes away", "no centrifugal term", "no centrifugal force", "no repulsive", "no outward", "no spinning", "no rotation energy", "angular momentum is zero", "zero angular momentum", "kills the term", "proportional to l(l+1) which is", "barrier is not there", "is not there for s", "centrifugal term is absent", "centrifugal repulsion"],
        missingFeedback:
          "Evaluate the centrifugal term's coefficient at $l = 0$ before anything else. Say what number it comes to, and what that does to the term it multiplies.",
      },
      {
        phrases: ["nonzero density at r=0", "nonzero probability at r=0", "nonzero at r=0", "nonzero at the origin", "nonzero amplitude there", "reaches the origin", "found at the origin", "nothing keeps it away", "no barrier keeping", "only s states", "only s-states", "nonzero density", "present at the nucleus", "nonzero value at the origin", "be at the nucleus", "be at the origin", "be at r=0", "be at the center", "be found at the nucleus", "be found at the center", "be found at r=0", "reach the origin", "nothing pushing", "origin is not zero", "reach the nucleus", "chance of being at", "not zero at r=0", "not zero at the origin", "right in the middle", "into the middle", "be in the middle", "be in the center", "be in the centre", "be there", "at the nucleus is", "allowed at the nucleus", "sit at the nucleus", "touch the nucleus", "reaches the nucleus", "finite at the origin", "finite at r=0", "finite and nonzero", "psi(0) not 0", "nonzero |psi(0)|", "nonzero value at the nucleus", "nothing stops", "nothing pushes", "not vanish at r=0", "not vanish at the origin", "has density there", "density there is not zero", "at the origin is not zero"],
        missingFeedback:
          "You have the effective potential. Now say what its shape near the origin allows, and what that means for whether an s state has any presence at the nucleus.",
      },
    ],
    incorrectFeedback: "The shape of $V_{\\text{eff}}$ settles nothing until it is evaluated. Put the $s$-state's angular quantum number into the centrifugal coefficient and compute the number it gives, then say what a potential with nothing extra added to it permits at the very center.",
    partialFeedback: "You have the coefficient's value. Now draw the physical consequence: with nothing pushing the electron outward, is there anything stopping it from being found at the very center of the atom?",
    modelAnswers: [
      "With l=0 the coefficient is 0(0+1)=0, so the centrifugal term vanishes identically and V_eff is exactly V(r). Since nothing keeps the electron away from the origin, an s state can have nonzero density at r=0, which a p state cannot.",
      "The centrifugal term's coefficient is zero when l=0, so that term drops out entirely. There is no barrier keeping the electron out, so it can be found at the nucleus.",
    ],
  },
  hints: [
    { text: "The centrifugal term carries a coefficient that depends on the angular quantum number. Write that coefficient down." },
    { text: "Now evaluate it for an s state. What number comes out, and what does the whole centrifugal term become?" },
    { text: "Compare $V_{\\text{eff}}$ with $V$. With nothing added, ask what stops the electron reaching the very center, and then check whether the 1s and 2p radial functions agree with your answer there." },
  ],
  solution: {
    steps: [
      { description: "$l(l+1)\\hbar^{2}/2mr^{2}$ with $l = 0$ gives $0\\times 1\\times\\hbar^{2}/2mr^{2} = 0$ for any $r > 0$." },
      { description: "So $V_{\\text{eff}}(r)=V(r)$ exactly for $l = 0$, and no effective repulsion pushes the electron away from $r = 0$." },
      { description: "This is why only $s$ states $(l = 0)$ have nonzero probability density exactly at the nucleus; every $l > 0$ state is forced away from $r = 0$ by its centrifugal barrier." },
    ],
    finalAnswer: "$l(l+1) = 0$ for $l = 0$, so the centrifugal term vanishes identically and $V_{\\text{eff}}=V$. Only $s$ states can have nonzero density at $r = 0$.",
  },
  explanation: {
    correctIdea: "At $l = 0$ the centrifugal term vanishes, so $V_{\\text{eff}}=V$ and an $s$ state has nonzero density at $r = 0$: $R_{10}(0) = 2$, while $R_{21}(0) = 0$.",
    whyCorrect: "Matches both the algebra ($l(l+1) = 0$ only at $l = 0$) and the actual radial wavefunctions' behavior at $r = 0$.",
    whyWrong: ["Claiming all states vanish at $r = 0$, or that none do, contradicts the explicit $l$-dependence of the centrifugal term."],
  },
};
