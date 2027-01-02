import type { ConceptualProblem } from "@/lib/problems/types";

export const capstoneLandscapeTimelinePredictionEvaluation: ConceptualProblem = {
  meta: {
    slug: "capstone-landscape-timeline-prediction-evaluation",
    title: "Evaluating a Confident Quantum Computing Timeline Claim",
    course: "research-methods-and-synthesis",
    lesson: "apex/research-methods-and-synthesis/capstone-the-quantum-computing-landscape-today",
    difficulty: "master",
    estimatedMinutes: 10,
    problemType: "conceptual",
    tags: ["state-of-the-field", "timelines", "claim-evaluation", "synthesis", "calibration"],
    prerequisites: [
      "apex/research-methods-and-synthesis/capstone-the-quantum-computing-landscape-today",
      "apex/fault-tolerance-frontiers/capstone-resource-estimation-for-a-real-algorithm",
    ],
  },
  question: {
    type: "conceptual",
    prompt:
      "An op-ed states: 'Experts broadly agree that quantum computers capable of breaking RSA-2048 encryption will exist within the next five years.' Explain why the Quantum Computing Landscape Today capstone's calibrated-uncertainty stance treats a confident timeline claim like this one with essentially the same skepticism it applies to an unverified quantum-advantage claim, and state specifically what you would need to know about the basis for this prediction before treating it as anything more than one disputed projection among many. Say also what the record of earlier predicted dates in this field should do to your trust in a new one.",
    placeholder:
      "Is 'five years' a proven theorem, a conjecture with named evidence, or something else entirely? What kind of claim is a timeline prediction? What would it have to be resting on (a resource estimate? an extrapolated trend? a company roadmap?) to carry real weight?",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "track record",
          "past predictions wrong",
          "past predictions missed",
          "past predictions have slipped",
          "dates slip",
          "keep slipping",
          "dates were missed",
          "dates came and went",
          "missed deadlines",
          "came and went",
          "didnt come true",
          "did not come true",
          "too optimistic",
          "predictions were optimistic",
          "often been wrong",
          "repeatedly wrong",
          "been wrong",
          "wrong before",
          "poor track record",
          "overconfident predictions",
          "consistently wrong",
          "slipped",
          "can slip",
          "missed before", "didnt happen", "often too early", "have come and gone", "missed dates", "dates have failed", "dates in quantum have been wrong", "dates were often not reached", "not reached", "usually postponed", "postponed", "predictions in this field were wrong", "old timelines failed", "poor record", "overoptimism", "old predictions missed", "dates were wrong", "guessed dates before and been wrong",
        ],
        missingFeedback:
          "One piece is missing: confident dates in this field have slipped before, even at short range, which is an empirical reason to discount the confident phrasing.",
      },
      {
        phrases: ["roadmap", "engineering target", "not a theorem", "not proven", "not a proven", "aspirational goal", "internal target", "not evidence", "no evidence", "isnt proof", "is not proof", "forecast", "a guess", "an opinion", "just opinion", "projection", "unverified", "just a guess", "its a guess", "speculation", "an estimate", "just estimation", "no proof", "nobody can prove", "nobody proved", "nobody can know", "company goal", "not a result", "not a proven thing", "its a prediction", "only projection"],
        missingFeedback:
          "You have called the field's forecasting record into question. Now classify the claim itself: what kind of statement is a date, and what is it if it began life as one company's internal plan?",
      },
      {
        phrases: ["resource estimate", "assumptions", "error rate assumptions", "qubit count needed", "what basis", "extrapolation", "magic state", "code distance", "error rate", "qubit count", "qubit numbers", "how many qubits", "based on", "rests on", "rest on", "what data", "rate of improvement","how big", "which assumptions", "assumptions about", "hardware progress", "hardware trend", "hardware trajectory", "they are improving", "machines improving", "qubits needed", "number of qubits", "scaling model", "method behind", "growth assumption", "what evidence", "where is the evidence", "where come", "who was surveyed", "what are they basing", "is this one based"],
        missingFeedback:
          "You have classified the claim. Now say what you would actually ask for before crediting it, in terms of the numbers such a forecast has to be built on.",
      },
    ],
    incorrectFeedback:
      "A date is a different kind of statement from a theorem or from an evidenced conjecture, and the three-tier framework has no slot for it: it is a forecast about future engineering execution. The error is to grade such a claim by the confidence of its phrasing instead of by what sits underneath it. Two questions get skipped. What calculation, if any, did the number come out of, and does that calculation account for the overheads the resource-estimation capstone computes? And who is making the claim, since an internal delivery goal and an independent forecast are different objects even when they carry the same date. A third thing to weigh is that confident dates in this field have slipped before, even at short range.",
    partialFeedback:
      "Part of it is there. Three separate moves are needed: say what kind of claim a date actually is, name one concrete thing you would ask to see before treating it as more than one person's projection, and say what it does to your prior that confident dates in this field have slipped before.",
    modelAnswers: [
      "A five-year date is not a theorem and not even an evidenced conjecture; it is a forecast about engineering execution, and confident dates in this field have slipped before, even at short range. Before I credited it I would want the resource estimate it rests on, including magic state distillation and code distance assumptions, and I would want to know whether it is really a company roadmap target being reported as a prediction.",
      "Forecasts like this have slipped before, even at short range. The claim is not proven, and an internal roadmap is an engineering target, not evidence. I would ask what basis it has: which resource estimate, what error rate assumptions, and what qubit count needed for RSA-2048.",
    ],
  },
  hints: [
    { text: "Is 'five years' a mathematical theorem, an empirically-evidenced conjecture, or a different kind of claim altogether?" },
    { text: "Recall Fault Tolerance Frontiers' own resource-estimation capstone: what specific, checkable assumptions did a physical-qubit estimate depend on?" },
    { text: "A company's roadmap target and an independent, evidence-based forecast are not the same kind of statement. Which one is this claim, and how would you tell?" },
  ],
  solution: {
    steps: [
      { description: "A timeline prediction is not the same kind of statement as a proven theorem or even a strongly-evidenced conjecture; it is a forecast about future engineering execution, which depends on many uncertain, compounding factors (achievable physical error rates at scale, qubit-count scaling, decoder throughput, funding, and unforeseen technical obstacles)." },
      { description: "Confident dates in this field have slipped before, even at short range. The capstone declines to offer one and treats the uncertainty itself as the thing to understand." },
      { description: "A rigorous resource estimate (like Fault Tolerance Frontiers' own capstone) can tell you how many physical qubits, at what code distance and error rate, a given algorithm needs. Translating that into a calendar date additionally requires assuming a rate of hardware improvement that has not itself been proven and has nothing like the decades of failed attacks that support factoring's classical hardness." },
      { description: "Before accepting a timeline claim, check: what resource estimate (if any) underlies it, and does that estimate account for magic-state distillation, routing/connectivity overhead, and code distance; whether the claim is actually a company's internal roadmap target (an engineering goal) being reported as if it were an independent, evidence-based forecast; and what has actually been demonstrated versus merely assumed to continue scaling on schedule." },
    ],
    finalAnswer:
      "A timeline prediction is a forecast about future engineering execution, not a theorem or an evidenced conjecture, and confident dates in this field have slipped before, even at short range. Before treating one as more than a disputed projection, check what resource estimate it rests on (and whether that estimate accounts for magic-state distillation, routing overhead, and code distance), whether it's really a roadmap target being presented as a forecast, and what has actually been demonstrated versus merely assumed to scale on schedule.",
  },
  explanation: {
    correctIdea:
      "A confident timeline claim deserves the same 'what is this resting on' scrutiny as any other quantum-computing claim, because it is not a proven or even strongly-evidenced statement in the sense those terms carry here. It is a forecast, and even short-range forecasts in this field have slipped.",
    whyCorrect:
      "This extends to a timeline claim the same skepticism the capstone applies to hardware and advantage claims: identify what kind of statement it is, name what it would need to rest on to carry weight, and decline to treat confident phrasing as a substitute for that evidence.",
    whyWrong: [
      "Accepting 'experts broadly agree' at face value treats consensus framing as if it were proof or strong evidence, without checking what the consensus (if real) is based on.",
      "Dismissing all timeline discussion as worthless overcorrects. A resource estimate with clearly stated assumptions is useful information; what is unwarranted is converting it into a confident calendar date without stating the extrapolation that step requires.",
    ],
  },
};
