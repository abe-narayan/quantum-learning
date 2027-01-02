import type { ConceptualProblem } from "@/lib/problems/types";

export const synthesisStationaryDensityConstant: ConceptualProblem = {
  meta: {
    slug: "synthesis-stationary-density-constant",
    title: "Two Routes to Stationary Averages",
    course: "wave-mechanics",
    lesson: "quantum-mechanics/wave-mechanics/wave-mechanics-challenge",
    difficulty: "advanced",
    estimatedMinutes: 8,
    problemType: "conceptual",
    tags: ["synthesis", "stationary-states", "ehrenfest-theorem"],
    prerequisites: ["quantum-mechanics/wave-mechanics/wave-mechanics-challenge"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Combining the Schrodinger-equation-in-position-space lesson and Ehrenfest's theorem, explain in two or three sentences why an energy eigenstate's $\\langle x\\rangle$ and $\\langle p\\rangle$ are both exactly constant in time, using two independent lines of reasoning that both reach the same conclusion.",
    placeholder: "Give two independent arguments for why ⟨x⟩ and ⟨p⟩ are constant for an eigenstate...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["pure phase", "|psi|^2 unchanged", "probability density constant", "stationary", "global phase", "phase factor", "only a phase", "just a phase", "overall phase", "density does not change", "density is constant", "density is time independent", "phase cancels", "phase factor cancels", "phase drops out", "cancels so nothing changes", "does not depend on time", "doesnt depend on time", "spinning phase", "turns its phase", "phase which cancels", "multiplies by a phase", "phase invariance", "times its opposite", "|psi|^2 is constant", "is static", "probabilities dont change", "probabilities never change", "density doesnt move"],
        missingFeedback:
          "Give the direct argument first. Say what time evolution does to an energy eigenstate, and what survives of that in the probability density.",
      },
      {
        phrases: ["ehrenfest", "d<x>/dt = <p>/m", "derivative is zero", "constant implies zero derivative", "commutator", "time derivative of the expectation", "expectation value has zero derivative", "[h,x]", "[h,p]", "[H,A]", "d<p>/dt = 0", "d<A>/dt", "dA/dt", "zero rate of change", "E - E", "E minus E", "E<A>", "how averages change", "how the average", "change rate", "rate of change", "rate equation", "right hand side is zero", "H A minus A H"],
        missingFeedback:
          "You have the density argument. The question asks for a second, independent one: bring in the theorem about how expectation values move, and say what it gives here.",
      },
    ],
    incorrectFeedback: "'An energy eigenstate does not change' is the thing to be shown, not the reason. An energy eigenstate does change: it acquires a time-dependent factor out front. Two separate arguments then have to explain why that factor leaves both averages fixed.",
    partialFeedback: "One route is not the whole exercise. The exercise is the agreement of two independent ones: add whichever you left out, either the one that inspects the time-dependent factor directly, or the one that differentiates both averages and evaluates the commutators.",
    modelAnswers: [
      "First argument: an energy eigenstate only picks up a pure phase in time, so the probability density constant follows and any average computed from it cannot move. Second argument: Ehrenfest gives d<x>/dt = <p>/m and the momentum derivative is zero here, so both averages are constant. Two independent routes, same conclusion.",
      "The state evolves by a pure phase, so |psi|^2 unchanged means no average can shift. Independently, Ehrenfest's theorem's derivative is zero for such a state. Both lines of reasoning agree.",
    ],
  },
  hints: [
    { text: "Write the eigenstate's full time dependence out. What multiplies $\\psi(x)$, and what is that factor's modulus?" },
    { text: "For the second route, start from the general identity for the time-derivative of an expectation value, $d\\langle A\\rangle/dt = (i/\\hbar)\\langle[H,A]\\rangle$, which holds for any state." },
    { text: "Evaluate the commutator of H with each operator in an energy eigenstate. The two routes should land on the same conclusion by different roads." },
  ],
  solution: {
    steps: [
      { description: "Direct argument: an eigenstate evolves by a pure phase, so $|\\psi(x,t)|^2=|\\psi_n(x)|^2$ is exactly constant, and so is $\\langle x\\rangle$. The same phase cancels between $\\psi^*$ and $\\psi$ in $\\langle p\\rangle$, so it is constant too." },
      { description: "Ehrenfest argument, which never looks at the density at all: for any observable $A$, $d\\langle A\\rangle/dt = (i/\\hbar)\\langle[H,A]\\rangle$. In an energy eigenstate $H$ can be made to act leftward or rightward and returns the same number $E$ either way, so $\\langle[H,A]\\rangle = E\\langle A\\rangle - E\\langle A\\rangle = 0$. Setting $A=x$ and then $A=p$ gives $d\\langle x\\rangle/dt = d\\langle p\\rangle/dt = 0$ directly." },
    ],
    finalAnswer: "An energy eigenstate only picks up a global phase, so its probability density and its averages cannot change. Ehrenfest's theorem reaches $d\\langle x\\rangle/dt=d\\langle p\\rangle/dt=0$ independently, because $\\langle[H,A]\\rangle$ vanishes in an eigenstate of $H$.",
  },
  explanation: {
    correctIdea: "The phase $e^{-iE_nt/\\hbar}$ cancels between $\\psi^*$ and $\\psi$, so neither $\\langle x\\rangle$ nor $\\langle p\\rangle$ can depend on time.",
    whyCorrect: "Ehrenfest gives the same result because $\\langle[H,A]\\rangle = E\\langle A\\rangle - E\\langle A\\rangle = 0$. With $A=x$ it also shows that $\\langle p\\rangle = m\\,d\\langle x\\rangle/dt = 0$ in a bound state.",
    whyWrong: ["Giving only one of the two arguments misses the synthesis this problem asks for: the point is that two independent routes reach the same conclusion."],
  },
};
