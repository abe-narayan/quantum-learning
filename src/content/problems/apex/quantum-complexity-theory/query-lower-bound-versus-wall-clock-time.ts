import type { ConceptualProblem } from "@/lib/problems/types";

export const queryLowerBoundVersusWallClockTime: ConceptualProblem = {
  meta: {
    slug: "query-lower-bound-versus-wall-clock-time",
    title: "What the √N Bound Does and Does Not Fix",
    course: "quantum-complexity-theory",
    lesson: "apex/quantum-complexity-theory/query-complexity-and-lower-bounds",
    difficulty: "master",
    estimatedMinutes: 9,
    problemType: "conceptual",
    tags: ["query-complexity", "lower-bounds", "oracle-model", "scope-of-a-theorem"],
    prerequisites: ["apex/quantum-complexity-theory/query-complexity-and-lower-bounds"],
  },
  question: {
    type: "conceptual",
    prompt:
      "An engineer runs unstructured search on real hardware. On the bench there is no black box: the marking step is a compiled circuit of roughly ten thousand gates that evaluates $f$ and flips the sign of the marked basis state, and the diffusion step sitting in between has to be executed too. The bound $Q_2(\\mathrm{OR}_N) = \\Theta(\\sqrt{N})$ is proved twice over, by the adversary method and by the polynomial method. Explain (a) what that result is a statement about, given the way the model it was proved in defines an algorithm's cost, and (b) why it fixes no figure in seconds for this device, in either direction.",
    placeholder:
      "Name the single quantity the theorem bounds. Then say what the model charges an algorithm nothing for, why that exemption is what makes the proof possible, and what the same exemption costs you when you try to predict a duration on real hardware.",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["counts oracle calls", "counts only oracle calls", "oracle calls", "oracle queries", "number of oracle calls", "number of queries", "how many queries", "how many oracle calls", "queries to the oracle", "calls to the oracle", "number of calls", "number of times", "times you call", "times the oracle", "counts queries", "queries are counted", "only queries", "bounds queries", "query complexity", "calls to f", "how many times", "how often", "peeks", "number of lookups", "oracle invocations", "invocations", "query number", "oracle uses", "number of questions", "number of oracle uses", "queries only", "only oracle", "calls of", "by calls", "about counting", "counts questions", "query count", "how often we ask"],
        missingFeedback:
          "Start by naming the single quantity the theorem puts a bound on. It is a tally of one specific kind of step, not a duration.",
      },
      {
        phrases: [
          "computation between queries",
          "between queries is free",
          "work between queries",
          "everything else is free",
          "everything else free",
          "everything else costs nothing",
          "other operations are free",
          "gates are free",
          "free in the model",
          "unlimited computation",
          "unrestricted computation",
          "charged nothing for",
          "ignoring everything",
          "are ignored",
          "gates in between",
          "everything in between",
          "cost of a query",
          "how long each",
          "how long a call",
          "each call is",
          "a query is a circuit",
          "query here is a big circuit",
          "gate speed",
          "gate time",
          "time per gate",
          "depends on the hardware",
          "duration of",
          "gate cost of the oracle",
          "cost of a single query",
          "cost per query",
          "how long one query takes",
          "how long a query takes",
          "how long each query takes",
          "what one query costs",
          "what each query costs",
          "time a query takes",
          "says nothing about runtime",
          "does not fix a runtime",
          "clock rate",
          "hardware speed",
          "one query is a circuit", "how long one check", "how long that step", "how long a lookup", "other stuff", "pretended to be free", "time per query", "price per query", "cost of a call", "for free", "free on paper", "no cost","all other work is free", "any amount of time", "nanosecond", "duration of one", "one evaluation depends", "unpriced", "gate times", "hardware data", "between calls", "not the time", "not about time", "not how long", "not seconds", "how slow each", "everything else as free", "costs zero", "cost of oracle", "ignores gate", "length of a call",
        ],
        missingFeedback:
          "The quantity the theorem bounds is there. What is still missing is why that does not give a duration. Say what the model charges nothing for, or what would have to be measured on this bench before a figure in seconds could follow.",
      },
    ],
    incorrectFeedback:
      "Two separate failures are bundled together here. The first is about scope: the theorem was proved inside a model that charges an algorithm for one thing and hands it everything else for nothing, and part (a) asks you to name that one thing and say what the exemption buys the proof. The second is about units: a bound on how many times something happens is not a duration until you multiply it by what one of those happenings costs on the bench, and this bench also has to run the step in between. Name the quantity being bounded, name the exemption, and say what would have to be measured before seconds could be quoted.",
    partialFeedback:
      "Part of it is there. Two things have to appear together: the single quantity the theorem bounds, and the reason a bounded count of that quantity still leaves a duration undetermined on this device.",
    modelAnswers: [
      "Theta(sqrt N) counts oracle calls and nothing else. The model charges you nothing for the computation between queries, which is why one proof can cover every algorithm. On the bench that exemption is fiction: one query is ten thousand gates, so until you know the gate cost of the oracle the theorem fixes no runtime at all.",
      "It bounds the number of queries. Everything else is free in the model, so the diffusion step and the compiled marking circuit cost the theorem nothing. That is why it says nothing about runtime in seconds, neither a floor nor a ceiling, until someone tells you how long one query takes.",
    ],
  },
  hints: [
    { text: "The model's definition of cost is doing all the work in part (a). Go back to what it says an algorithm is charged for, and what it declines to charge for." },
    { text: "Set part (b) up as a product rather than a single figure: a tally of something, multiplied by whatever one of those things costs to execute, plus whatever the device does in between." },
    { text: "Both proofs allow the algorithm to do arbitrary work between one call and the next, at no charge. Ask what that permission buys the proof, and what the same permission costs an estimate of a real machine." },
  ],
  solution: {
    steps: [
      {
        description:
          "The query model charges an algorithm for exactly one thing: calls to the oracle gate. Every other unitary between calls is free and unlimited. These unitaries are fixed in advance, independent of the input, and whatever the queries have revealed lives in the quantum state they act on. $\\Theta(\\sqrt N)$ is therefore a statement about a count of oracle calls, and about nothing else.",
      },
      {
        description:
          "That exemption is not a simplification the proofs tolerate; it is what makes them possible. Both the adversary method and the polynomial method need to rule out every conceivable algorithm at once. Granting the algorithm unlimited free computation means the proof never has to reason about what that computation is: the adversary method only needs that one query moves a progress measure by a bounded amount, and the polynomial method only needs that one query raises the degree of each amplitude by at most one, and so the degree of the acceptance probability by at most two.",
      },
      {
        description:
          "On this device neither half of the accounting survives. One query is a compiled circuit of about ten thousand gates, so the tally has to be multiplied by a per-call cost the theorem never mentions, and the diffusion step the model hands over for free is a real circuit the hardware has to execute. A duration is a product of a count and a cost per item, and the theorem supplies only the count.",
      },
      {
        description:
          "The bound also carries a suppressed constant, so it does not even pin the count exactly for one $N$. The success-maximizing Grover iteration count is 3 for $N=16$, while the hand-computed $\\mathrm{ADV}(\\mathrm{OR}_{16})$ is 4, and $Q_2(f)=\\Omega(\\mathrm{ADV}(f))$ is consistent with that for any constant $c\\le3/4$. What the bound does establish is a growth rate that has no ceiling, so no fixed query count works for every $N$.",
      },
    ],
    finalAnswer:
      "$\\Theta(\\sqrt{N})$ counts oracle calls and nothing else. All computation between queries is free in the model, and that exemption is exactly what lets one proof cover every conceivable algorithm. On real hardware the exemption is fiction and one query is a circuit of thousands of gates, so the gate cost of the oracle and the cost of the diffusion step would both have to be measured before any figure in seconds followed; the theorem sets neither a floor nor a ceiling on wall-clock time.",
  },
  explanation: {
    correctIdea:
      "A query lower bound is a statement about a tally, proved in a model that deliberately gives away everything except that tally, and a tally becomes a duration only when multiplied by a cost per item the model never supplies.",
    whyCorrect:
      "The universal quantifier is the whole content of a lower bound: it has to hold against every algorithm, including ones nobody has invented. Making all non-query computation free is what shrinks the space of things a proof must reason about down to something an adversary matrix or a polynomial degree can control. The price of that shrinkage is paid on the other side: the model has thrown away precisely the quantities, gate cost per call and the work between calls, that a wall-clock estimate is made of.",
    whyWrong: [
      "Treating a query bound as a circuit-complexity or time-complexity bound. This is the scope error the lesson attaches to both techniques and that BQP and Oracle Complexity attached to BBBV: a proof about calls to a black box says nothing about an algorithm allowed to inspect f's internal structure directly.",
      "Reading the raw number as an exact query count. The theorem promises an order of growth up to a fixed universal constant, which is why a real optimum can sit below the computed adversary value with no contradiction.",
    ],
  },
};
