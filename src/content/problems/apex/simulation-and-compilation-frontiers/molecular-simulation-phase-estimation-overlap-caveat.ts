import type { ConceptualProblem } from "@/lib/problems/types";

export const molecularSimulationPhaseEstimationOverlapCaveat: ConceptualProblem = {
  meta: {
    slug: "molecular-simulation-phase-estimation-overlap-caveat",
    title: "Is Quantum Phase Estimation's Efficiency Really Unconditional?",
    course: "simulation-and-compilation-frontiers",
    lesson: "apex/simulation-and-compilation-frontiers/quantum-simulation-of-molecules",
    difficulty: "master",
    estimatedMinutes: 9,
    problemType: "conceptual",
    tags: ["quantum-phase-estimation", "vqe", "ground-state-overlap", "fault-tolerance", "honest-scope"],
    prerequisites: ["apex/simulation-and-compilation-frontiers/quantum-simulation-of-molecules"],
  },
  question: {
    type: "conceptual",
    prompt:
      "A colleague claims: 'Quantum phase estimation applied to a molecular Hamiltonian gives a provably polynomial-time algorithm for the ground-state energy, full stop. This is a real, unconditional quantum advantage over classical quantum chemistry.' Identify the specific assumption this claim glosses over, explain concretely what happens to phase estimation's success probability when that assumption fails, and say why finding a state that satisfies it is itself a nontrivial, unsolved-in-general problem.",
    placeholder: "Think about what state phase estimation is actually run on, and what its measured-energy distribution depends on...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["overlap", "ground state overlap", "squared overlap", "amplitude squared", "probability of projecting", "initial state", "trial state", "starting state", "input state", "prepared state", "near the ground state", "close to the ground state", "prepare the ground state", "good guess", "starting guess", "guiding state", "good input", "poor input", "bad input", "looks a lot like the answer", "ground state weight", "start matches"],
        missingFeedback:
          "Phase estimation is run on something. Name what property of it the claim takes for granted, because that is where the assumption is hiding.",
      },
      {
        phrases: [
          "exponentially small",
          "exponentially small success",
          "vanishes exponentially",
          "shrinks exponentially",
          "exponentially many repetitions",
          "exponentially many shots",
          "exponential number of repetitions",
          "exponentially many runs",
          "exponential number of runs",
          "exponentially large number of runs",
          "grows exponentially",
          "grow exponentially",
          "falls exponentially",
          "decays exponentially",
          "exponentially tiny",
          "almost never",
          "very rarely",
          "very unlikely",
          "becomes tiny",
          "can be tiny",
          "low success",
          "many repeats",
          "mostly returns excited", "super small", "tiny chance", "tiny success", "basically never", "rare success", "probability is very small", "enormous number of times", "crazy amount of times", "runs blow up", "cost blows up", "vanishing probability", "grows as one over", "tons of retries", "exponential number of repetition", "mostly measure excited", "other eigenvalues", "only efficient if", "hardly ever", "exponential repetition",
        ],
        missingFeedback:
          "Now the consequence: say what that quantity does to the number of repetitions for a poor guess on a strongly correlated system, and where the cost the algorithm claimed to remove has reappeared.",
      },
      {
        phrases: ["state preparation", "finding a good", "not automatic", "unsolved", "open problem", "no general recipe", "no general method", "no efficient", "nobody knows how", "qma hard", "hard in general", "finding such a state is hard", "preparing it is hard", "hard to prepare", "hard to find", "no easy way", "nobody solved", "nobody has solved", "not solved", "is the open part", "no universal method", "no general efficient", "no general way", "no recipe", "qma", "not known to be efficient", "as hard as the original", "difficult problem", "instance dependent", "hard to guarantee", "is open", "hard problem", "no way to build", "how to always build"],
        missingFeedback:
          "The argument is incomplete until it says how hard it is to guarantee the assumption holds in the first place.",
      },
    ],
    incorrectFeedback:
      "Phase estimation does not go looking for the lowest energy; it reports the energy of whichever eigenstate the register you handed it happens to collapse onto. The advertised cost is therefore conditional on something the advertisement leaves out, and that something is a property of what you fed in, not of the circuit. Name the quantity that decides how often the readout lands on the level you wanted, and say what happens to the run count when that quantity is tiny.",
    partialFeedback:
      "A complete answer makes three things explicit: the quantity that sets how often the readout returns the level you want, what happens to the number of repetitions when that quantity is tiny, and the fact that constructing a good guess to feed in is itself an unsettled, problem-by-problem difficulty rather than something the algorithm hands you.",
    modelAnswers: [
      "It assumes you already have a good initial state. Phase estimation's success probability is the squared overlap of your trial state with the true ground state, and if that overlap is exponentially small you need exponentially many repetitions to see the right energy, so the exponential cost just moves. Finding such a state is state preparation, and in general that is an open problem.",
      "The assumption it hides is the input state. What you measure is distributed by the overlap with the eigenstates, so a bad guess gives an exponentially small chance of landing on the ground state and you would need exponentially many shots. There is no general recipe for preparing a good guess.",
    ],
  },
  hints: [
    { text: "Phase estimation does not measure the lowest energy directly. It measures the energy of whichever eigenstate component the register you supplied collapses onto." },
    { text: "Write the supplied register as $c_0|E_0\\rangle$ plus other eigenstates. Which number in that expression governs how often the readout returns $E_0$?" },
    { text: "For a poor guess on a strongly correlated molecule (a single Hartree-Fock determinant, say), that number can be minuscule, and the run count needed to see $E_0$ even once blows up accordingly. Ask where the saved cost went." },
  ],
  solution: {
    steps: [
      { description: "Quantum phase estimation run on a prepared initial state $|\\psi\\rangle$ returns an energy estimate distributed according to $|\\psi\\rangle$'s expansion in the Hamiltonian's true eigenbasis; it returns (an estimate of) the ground energy $E_0$ with probability equal, to leading order, to $|\\langle E_0|\\psi\\rangle|^2$, the squared overlap between the prepared state and the true, unknown ground state." },
      { description: "The polynomial-time claim is therefore conditional on $|\\langle E_0|\\psi\\rangle|^2$ being at least inverse-polynomially large in system size. If it is instead exponentially small, a real risk for strongly correlated molecules where a single classically cheap reference state such as Hartree-Fock is a poor approximation to the true ground state, then the number of repetitions needed to see $E_0$ at all also grows exponentially. The exponential cost returns through the state-preparation step even though the phase-estimation circuit itself runs in polynomial time per shot." },
      { description: "Constructing a state with provably non-negligible ground-state overlap is, for a general strongly correlated Hamiltonian, itself an unsolved, instance-dependent problem. It is sometimes addressable with adiabatic state preparation or a good classical guess (a coupled-cluster or DMRG-informed reference, say), but there is no general, efficient recipe guaranteed to work for every classically hard molecule." },
    ],
    finalAnswer:
      "The claim glosses over the initial-state-overlap assumption. Phase estimation's success probability scales with $|\\langle\\text{ground state}|\\text{initial state}\\rangle|^2$, which can be exponentially small for a badly chosen guess, so the exponential cost returns through the number of repetitions needed. Provably guaranteeing a good initial state is itself an open, problem-dependent difficulty, not a free byproduct of the algorithm.",
  },
  explanation: {
    correctIdea:
      "Phase estimation's polynomial-time ground-state-energy estimate is conditional on starting from a state with non-negligible overlap with the true ground state. That is a real, often-underappreciated caveat, not an automatic guarantee.",
    whyCorrect:
      "Phase estimation returns the energy of whichever eigenstate the prepared register collapses onto, and it does so with probability equal to the squared overlap. An exponentially small overlap therefore means an exponentially large number of runs, and no improvement to the simulation circuit touches that.",
    whyWrong: [
      "Treating phase estimation's polynomial query complexity in the simulated unitary as the full cost ignores that the number of repetitions needed to succeed even once depends on a completely separate quantity: the initial state's overlap with the unknown ground state.",
    ],
  },
};
