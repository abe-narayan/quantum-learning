import type { ConceptualProblem } from "@/lib/problems/types";

export const shorsAlgorithmDoesNotProvePNeqBqp: ConceptualProblem = {
  meta: {
    slug: "shors-algorithm-does-not-prove-p-neq-bqp",
    title: "Why Shor's Algorithm Does Not Prove P ≠ BQP",
    course: "quantum-complexity-theory",
    lesson: "apex/quantum-complexity-theory/complexity-classes-p-np-and-bqp",
    difficulty: "master",
    estimatedMinutes: 8,
    problemType: "conceptual",
    tags: ["complexity-theory", "bqp", "shors-algorithm", "np-completeness"],
    prerequisites: ["apex/quantum-complexity-theory/complexity-classes-p-np-and-bqp"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Shor's algorithm places integer factoring in BQP, and no classical polynomial-time factoring algorithm is known. Explain precisely why this does not constitute a proof that P ≠ BQP, and separately why even a proof of factoring's classical hardness would not show that quantum computers can efficiently solve NP-complete problems.",
    placeholder:
      "Think about what kind of complexity class factoring actually belongs to, and what 'no known classical algorithm' would need to become in order to prove anything unconditional...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "not np-complete",
          "not known to be np-complete",
          "np intersect conp",
          "np ∩ conp",
          "np and conp",
          "easier than np-complete",
          "np-intermediate",
          "believed easier",
          "isnt np complete",
          "isnt known to be np complete",
          "not npcomplete",
          "isnt npcomplete",
          "not np hard",
          "not one of the hardest",
          "easier than np",
          "thought to be easier",
          "is an easier",
          "in np and conp", "not complete", "not so hard as np", "not the hardest", "hardest ones", "easier hard problem", "no reduction", "cant reduce", "cannot reduce", "not one of the super hard", "not np complete", "hardest puzzles", "translated into factoring", "every other np problem", "not np hard",
        ],
        missingFeedback:
          "The missing mathematical claim is covered. The second point is about placement: what Shor gives is an algorithm for factoring. Say where that problem sits relative to the hardest problems in NP, and what that placement means for carrying the algorithm over to them.",
      },
      {
        phrases: ["unproven", "not proven", "conjecture", "widely believed", "just believed", "only believed", "an assumption", "believed hard", "assumed hard", "nobody has proven", "nobody has proved", "no one has proven", "no one has proved", "havent proven", "havent found", "might be a fast", "could still be in p", "might be in p", "may be in p", "nobody has done", "need a lower bound", "need an unconditional", "have a lower bound", "dont have a lower bound", "do not have a lower bound", "open problem", "nobody proved", "just because no one", "just because nobody","maybe factoring is in p", "not finding","dont know for sure", "only not known", "still open", "is open", "absence of", "could still invent", "only a belief", "requires a lower bound", "lower bound for factoring is lacking", "same as doesnt exist", "we only think"],
        missingFeedback:
          "You have located factoring in the class landscape. Now look at the other leg: what is the actual status of 'nobody has found a fast classical method', as a claim, and what kind of result would change it?",
      },
    ],
    incorrectFeedback:
      "Two separate points get skipped here, and both are easy to miss because the algorithm really is a landmark. The first confuses 'nobody has found a fast classical method' with 'no fast classical method exists'. One is a fact about the last fifty years of effort; the other is a mathematical claim that has never been established. The second point is about placement: factoring is widely thought to be easier than the hardest problems in NP, so a quantum algorithm for it is not known to carry over to those, and proving it classically hard would not change that.",
    partialFeedback:
      "Half of it is there. There are two separate points, not one: the missing mathematical claim about classical difficulty, and the question of where factoring sits relative to the hardest problems in NP. Name both.",
    modelAnswers: [
      "Shor puts factoring in BQP, but 'no known classical algorithm' is not a proof. That factoring is classically hard is a widely believed conjecture, not a theorem, and you would need an unconditional lower bound ruling out any classical polynomial-time algorithm to close it. Factoring also is not known to be NP-complete; it sits in NP intersect coNP and is believed easier.",
      "Two things are missing. First, factoring is not NP-complete, it lives in NP and coNP, so it is believed easier than the hard cases. Second, the claim that it has no classical polynomial-time algorithm is unproven; proving P != BQP would need an unconditional lower bound, which is an open problem.",
    ],
  },
  hints: [
    {
      text: "A separation theorem P ≠ BQP would require an unconditional lower bound: a proof that NO classical polynomial-time algorithm can solve some problem in BQP. Has that been proven for factoring?",
    },
    {
      text: "Separately, ask what class factoring actually belongs to among classical complexity classes. Is it known to be NP-complete, or something believed strictly easier?",
    },
    {
      text: "\"No known classical algorithm\" (a historical fact about what's been tried) and \"no classical algorithm exists\" (an unconditional lower bound) are different claims. Which one does Shor's algorithm's significance rest on?",
    },
  ],
  solution: {
    steps: [
      {
        description:
          "Shor's algorithm unconditionally proves factoring is in BQP (a polynomial-size quantum circuit family solves it with bounded error).",
      },
      {
        description:
          "A proof of $\\mathsf{P}\\neq\\mathsf{BQP}$ via factoring would need factoring $\\notin\\mathsf{P}$ proven unconditionally. That has not been proven; it is the RSA security conjecture, believed but open.",
      },
      {
        description:
          "Separately, factoring is not known to be $\\mathsf{NP}$-complete: it sits in $\\mathsf{NP}\\cap\\mathsf{coNP}$, a class widely believed to be strictly easier than the $\\mathsf{NP}$-complete problems (since an $\\mathsf{NP}$-complete problem in $\\mathsf{coNP}$ would imply $\\mathsf{NP}=\\mathsf{coNP}$, itself believed false). So its quantum algorithm gives no known method for $\\mathsf{NP}$-complete problems. A proof of factoring's classical hardness would not change that: it would give $\\mathsf{P}\\neq\\mathsf{NP}$, but leave open whether $\\mathsf{NP}\\subseteq\\mathsf{BQP}$.",
      },
      {
        description:
          "So Shor's algorithm gives strong conditional evidence for $\\mathsf{P}\\neq\\mathsf{BQP}$, conditional on an unproven assumption, and gives no way to solve $\\mathsf{NP}$-complete problems.",
      },
    ],
    finalAnswer:
      "Shor's algorithm proves factoring is in BQP, but proving P ≠ BQP via factoring would additionally require an unconditional proof that factoring has no classical polynomial-time algorithm (currently a widely believed, unproven conjecture). Separately, factoring is not known to be NP-complete; it sits in NP ∩ coNP, believed strictly easier, so even that proof, which would give P ≠ NP, would not show that quantum computers can solve NP-complete problems. The unconditional lower bound does not exist.",
  },
  explanation: {
    correctIdea:
      "Shor's algorithm is an unconditional theorem about where factoring sits (in BQP), but the popular leap to 'quantum computers are proven more powerful' skips over an unproven claim about classical hardness, and the theorem gives no quantum algorithm for NP-complete problems.",
    whyCorrect:
      "Distinguishing 'proven theorem' from 'strong conditional evidence resting on an unproven, widely believed assumption' is the precision complexity theory is built to provide, and collapsing the two is the mistake this lesson warns against.",
    whyWrong: [
      "Assuming 'no known classical algorithm' is the same as 'no classical algorithm exists' collapses a historical fact (decades of failed attempts) into an unconditional lower bound, which is a categorically different, much stronger kind of statement.",
      "Assuming a proof of factoring's hardness would also settle NP versus BQP: it would separate P from BQP and P from NP, but it would not decide whether quantum computers can solve NP-complete problems, since factoring isn't known to be NP-complete.",
    ],
  },
};
