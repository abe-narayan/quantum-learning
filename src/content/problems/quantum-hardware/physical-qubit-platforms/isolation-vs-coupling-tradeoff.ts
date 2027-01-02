import type { ConceptualProblem } from "@/lib/problems/types";

export const isolationVsCouplingTradeoff: ConceptualProblem = {
  meta: {
    slug: "isolation-vs-coupling-tradeoff",
    title: "Why Isolation and Fast Coupling Pull in Opposite Directions",
    course: "physical-qubit-platforms",
    lesson: "quantum-hardware/physical-qubit-platforms/capstone-comparing-qubit-platforms",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["capstone", "conceptual"],
    prerequisites: ["quantum-hardware/physical-qubit-platforms/capstone-comparing-qubit-platforms"],
  },
  question: {
    type: "conceptual",
    prompt: "Using trapped ions as your example, explain why strong environmental isolation (good for coherence) tends to work against strong, fast coupling (good for gate speed).",
    placeholder: "Trapped ions are well-isolated because... but this same isolation means gates must rely on...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["isolated", "isolation", "well-shielded", "atomic levels", "not easily perturbed", "shield", "insulated", "cut off", "hidden inside", "held in vacuum", "away from everything", "noise is small", "coupling to anything outside", "protected from", "noise cant get in", "noise from reaching", "keeps outside noise", "noise out", "nothing outside", "kept away from", "ignores its surroundings", "to their surroundings", "talk to the environment", "external fields", "decoupled from everything", "vacuum", "quiet", "can not touch", "soundproof", "nobody bothers", "barely couple to the environment"],
        missingFeedback:
          "Start with the coherence side. Say what it is about a trapped ion that keeps the environment from disturbing it.",
      },
      {
        phrases: ["slow", "weak coupling", "laser-driven", "microseconds", "barely feel each other", "barely feel another", "take a long time", "takes a long time", "coupling is weak", "weakly", "hardly talk", "barely talk", "barely interact", "takes ages", "weak handle", "weak interaction", "hardly feel", "takes a while", "link is weak", "interact very weak", "no direct", "almost no direct", "not talk much", "crawl", "ignores the other", "keeps the other ion out", "ignores its neighbour", "ignores its neighbor", "costs gate speed", "takes forever", "much time", "shared vibration", "shared shaking", "shared motion", "speed of gate is low"],
        missingFeedback:
          "Say what the isolation that protects one ion costs when two ions have to interact, and how it shows up in the gate time.",
      },
    ],
    incorrectFeedback: "The two halves are the same fact seen twice, and the answer has to say so. Name the property of a trapped ion's energy levels that keeps the environment from reaching them, then say what the same property means when two ions have to interact: their internal states have almost no direct coupling, so an entangling gate has to borrow one. The answer should say what that costs in gate duration.",
    partialFeedback: "Good. Now make the causal link explicit rather than listing the two facts side by side: say why the very thing that protects the qubit is what leaves two ions so weakly coupled, and why the entangling gate takes as long as it does.",
    modelAnswers: [
      "Trapped ions are extremely well isolated: the qubit lives in atomic levels that the environment barely touches, which is why coherence times are so long. But the same isolation means two ions' internal states barely interact with each other, so an entangling gate has to go through the chain's shared motion, a weak coupling that makes it slow, typically tens to hundreds of microseconds.",
      "You cannot have it both ways. Good isolation from the surroundings also means one ion's qubit barely feels another's, so the two-qubit gate works through a weak coupling and takes microseconds rather than nanoseconds.",
    ],
  },
  hints: [
    { text: "A trapped ion's qubit is a pair of internal atomic states that the surroundings barely reach. That is where the long coherence comes from." },
    { text: "A two-qubit gate needs one ion's qubit to feel another's. Ask what the same protection does to that." },
    { text: "The result is an entangling mechanism that is comparatively feeble, relying on a drive and on collective motion rather than on a strong direct link. Ask what that means for gate duration." },
  ],
  solution: {
    steps: [
      { description: "Trapped ions' atomic energy levels are naturally well-isolated from environmental perturbation, which is the property that gives them long coherence times." },
      { description: "This same isolation means two ions' internal states have almost no direct interaction. A drive can still rotate one ion on its own reasonably quickly; the hard part is making one qubit affect another." },
      { description: "As a result, entangling gates rely on comparatively weak, laser-driven coupling through the shared motional mode, so the gate speed is set by the trap frequency and the available laser power, typically giving gates of tens to hundreds of microseconds, compared with the nanosecond gates of a strongly, directly coupled superconducting circuit that is also more noise-sensitive." },
    ],
    finalAnswer: "The same isolation from environmental noise that gives trapped ions long coherence also leaves their qubits barely interacting with one another, so entangling gates go through the shared motion and are slow (typically tens to hundreds of microseconds).",
  },
  explanation: {
    correctIdea: "Trapped ions make the 'no free lunch' pattern concrete: the same isolation that protects coherence limits how strongly two qubits can be made to interact.",
    whyCorrect: "Coherence and two-qubit coupling pull against each other. An ion's internal levels are hard for the outside world to reach, including the ion next to it. A laser can rotate one ion, but coupling two goes through the shared motion, a weak, indirect handle, and that is why entangling gates typically take tens to hundreds of microseconds.",
    whyWrong: ["Restating 'there's always a tradeoff' without identifying the specific causal link, that isolation weakens coupling, does not demonstrate the mechanism."],
  },
};
