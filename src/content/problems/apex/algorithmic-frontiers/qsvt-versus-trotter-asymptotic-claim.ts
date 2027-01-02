import type { ConceptualProblem } from "@/lib/problems/types";

export const qsvtVersusTrotterAsymptoticClaim: ConceptualProblem = {
  meta: {
    slug: "qsvt-versus-trotter-asymptotic-claim",
    title: "Does QSVT Make Trotterization Obsolete?",
    course: "algorithmic-frontiers",
    lesson: "apex/algorithmic-frontiers/the-quantum-singular-value-transformation",
    difficulty: "master",
    estimatedMinutes: 8,
    problemType: "conceptual",
    tags: ["qsvt", "hamiltonian-simulation", "trotterization", "asymptotics"],
    prerequisites: ["apex/algorithmic-frontiers/the-quantum-singular-value-transformation"],
  },
  question: {
    type: "conceptual",
    prompt:
      "A classmate claims: 'QSVT-based Hamiltonian simulation has better asymptotic query complexity in the target precision $\\varepsilon$ than first-order Trotterization, so Trotterization is now obsolete and QSVT always wins in practice.' Explain precisely what's wrong with this claim, distinguishing an asymptotic query-complexity result from a universal practical recommendation, and say what QSVT actually establishes about Hamiltonian simulation and Grover's algorithm, and what it does not establish about Trotterization.",
    placeholder: "Think about what 'asymptotic' means, and what QSVT's unifying role actually is versus what it guarantees for any one fixed problem size...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["asymptotic", "asymtotic", "big-o", "big o", "query complexity", "scaling", "scales", "complexity", "growth rate", "limit statement", "goes to zero", "very small error", "small epsilon", "in the long run", "eventually", "limit theorem", "how it grows", "epsilon to 0", "eps to 0", "high accuracy", "tiny error", "growth of cost", "order of growth","huge precision"],
        missingFeedback:
          "The kind of claim being objected to is not named yet. Say what sort of statement a complexity result in $\\varepsilon$ actually is.",
      },
      {
        phrases: ["constant factor", "constants matter", "overhead", "not a practical verdict", "does not make it more practical", "need not matter in practice", "circuit depth", "gate count", "fewer gates", "fixed", "small problem", "doesn't mean", "cheaper", "trotter can win", "not better in practice", "ancilla", "on a given machine", "wins at", "constants", "finite", "particular instance", "your size", "crossover", "expensive", "costs a lot", "can still be faster", "can still win", "may be cheaper", "might beat", "can beat", "not doing better now", "fewer steps", "less gates", "gates not", "cost gates", "engineering advice", "not a crossover", "not always", "only tell you about", "prefactor", "hidden cost", "normal cases", "real size"],
        missingFeedback:
          "You have identified the kind of claim correctly. Now say why a better limit does not settle which method to run on a machine of a fixed size.",
      },
      {
        phrases: ["unify", "unifying", "unification", "framework", "special case", "explains why", "same construction", "one construction", "separate method", "different method", "different algorithm", "different approach", "one recipe", "same kind", "many algorithms", "covers grover", "recovers grover", "trotter is not", "doesnt include trotter", "does not include trotter", "says nothing about trotter", "not a generalisation", "same trick", "umbrella", "is an example of", "includes grover", "include grover", "containing grover", "contains grover", "connects grover", "two faces", "same type", "another way", "separate option", "separate tool", "subsumes", "not a case", "not inside", "not an instance", "nor refutes", "qsvt generalises", "grover is qsvt", "silent on trotter", "against trotter", "example of", "particular case", "its own thing", "lies outside", "part of it", "doesnt touch trotter"],
        missingFeedback:
          "The limits-versus-instances half is there. The other half is about what this construction's existence actually establishes: which of these methods it contains as special cases, and what that leaves for Trotterization. Say what that relationship is.",
      },
    ],
    incorrectFeedback:
      "Two different errors are stacked here. The first treats a statement about limiting behavior as if it were a verdict on any particular instance a reader might actually run. The second treats a new construction as having retired the older methods. QSVT reproduces Grover's algorithm as a special case, and it does not even contain Trotterization, which needs no block encoding and remains a separate method.",
    partialFeedback:
      "Half the claim is still standing. Name what a limiting statement about large $t$ or tiny $\\varepsilon$ does not settle for a problem of a size someone actually runs, and say what this newer construction does contain as a sub-case and what it leaves standing as a separate method.",
    modelAnswers: [
      "The claim mixes up an asymptotic query complexity result with a practical recommendation. Better big-O scaling in epsilon does not mean lower circuit depth on a fixed, small problem, where constant factors and overhead can easily go the other way. What QSVT really gives you is a unifying framework in which a Hamiltonian simulation algorithm and Grover both come out as special cases of one construction. Trotterization is a separate method it does not contain or retire.",
      "Asymptotic query complexity is about the limit, not about the machine you have. For a fixed problem size the constant factors and the overhead of block encoding can make Trotter cheaper in practice. QSVT's contribution is unification: Grover's algorithm and its own route to Hamiltonian simulation are instances of the same construction, while Trotter is a different algorithm for that job.",
    ],
  },
  hints: [
    { text: "A claim about behavior in the limit of large $t$ or tiny $\\varepsilon$ is not a claim about any particular $t$ and $\\varepsilon$ someone actually runs." },
    { text: "A method with the better limiting behavior can still need more gates at the sizes near-term devices reach, once block encodings and phase finding are counted." },
    { text: "Ask what the newer construction does to Grover's algorithm, which it contains as a special case, and what it leaves untouched: Trotter product formulas are a different method that it does not contain." },
  ],
  solution: {
    steps: [
      { description: "First-order Trotterization needs a number of steps linear in $1/\\varepsilon$ (on the order of $t^2/\\varepsilon$ for a fixed accuracy target), while QSVT-based simulation achieves query complexity scaling like $t +\\log(1/\\varepsilon)/\\log\\log(1/\\varepsilon)$, which is provably near-optimal and asymptotically better in $\\varepsilon$." },
      { description: "'Asymptotically better' describes behavior as $\\varepsilon\\to 0$ or $t\\to\\infty$; it is a statement about scaling exponents, not a claim that QSVT wins for every concrete, fixed-size instance. Constant factors, ancilla overhead, and the cost of constructing and controlling the block encoding itself can make Trotterization cheaper in practice for modest $t$ and modest accuracy targets." },
      { description: "QSVT's actual contribution here is explanatory and organizational: it shows that query-optimal Hamiltonian simulation and Grover-style amplitude amplification are both special cases of one polynomial-transformation construction, applied to different choices of P. Trotter product formulas are not instances of it; they are a separate method that needs no block encoding. That unification is real and significant, but it is a different claim from 'always strictly better,' which the asymptotic result alone does not establish." },
    ],
    finalAnswer:
      "The claim conflates an asymptotic query-complexity advantage (real, for large $t$ or small $\\varepsilon$) with a universal practical one; QSVT's actual contribution is unifying a Hamiltonian simulation algorithm and Grover's algorithm as special cases of one construction, which is compatible with Trotterization, a separate method, still being the better choice for many fixed, modest-size problems.",
  },
  explanation: {
    correctIdea: "An asymptotic complexity result and a practical recommendation for a fixed problem size are different claims, and QSVT's significance is as a unifying framework, not as a blanket replacement for other methods.",
    whyCorrect: "The claim runs together two separate things: what QSVT establishes about asymptotics, and what it establishes about which method to reach for. It recovers Grover's algorithm and a query-optimal simulation algorithm as instances of one polynomial construction (Trotterization is not one of them), which accounts for why those instances work; whether it also beats them at a given size is a different question with a different answer.",
    whyWrong: ["Concluding Trotterization is 'obsolete' ignores that near-optimal asymptotic scaling says nothing about constant factors, block-encoding overhead, or circuit depth at any particular, fixed problem size."],
  },
};
