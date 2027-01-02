import type { ConceptualProblem } from "@/lib/problems/types";

export const fourSGatesSandwiched: ConceptualProblem = {
  meta: {
    slug: "four-s-gates-sandwiched",
    title: "Four S Gates Sandwiched by H",
    course: "qubits-and-quantum-states",
    lesson: "quantum-computing/qubits-and-quantum-states/building-qubit-circuits",
    difficulty: "advanced",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["circuits", "composition", "s-gate"],
    prerequisites: [
      "quantum-computing/qubits-and-quantum-states/building-qubit-circuits",
      "quantum-computing/qubits-and-quantum-states/quantum-gates",
    ],
  },
  question: {
    type: "conceptual",
    prompt:
      "A friend built the circuit H, S, S, S, S, H (four S gates in a row, sandwiched by an H on each side) and claims it does nothing to any input state. Is this correct? Justify your answer using facts from earlier lessons in this course.",
    placeholder: "Give a verdict, then the two facts about S and H that support it.",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["the friend is right", "friend is right", "the friend is correct", "friend is correct", "the claim holds", "claim holds", "the circuit is the identity", "circuit is the identity", "equals the identity", "acts as the identity", "reduces to the identity", "net effect is the identity", "no net effect", "yes the friend", "yes the claim", "it does nothing", "does nothing overall", "whole circuit is the identity", "circuit does nothing", "overall identity", "cancels out completely", "yes it is", "yes because", "yes since", "yes s", "yes the", "yes its correct", "correct s", "true each", "nothing happens", "yes it", "yes four", "yes h", "i think yes", "its right", "it is right", "hes right", "he is right", "right because", "correct because", "true s", "is also i", "is nothing", "does nothing", "everything cancels", "cancel each other", "undo each other", "undo one another"],
        missingFeedback:
          "Give a verdict first: say whether it survives, and what the whole circuit does when taken as a single operation.",
      },
      // The superscript characters are load-bearing on their own: they strip to
      // the empty string, so they can only ever match as a literal substring of
      // what the student typed. Spelling them as "s⁴" or "h²=i" instead would
      // strip to "s" and "h i", which match almost any English sentence and
      // made these groups free.
      {
        phrases: ["s to the fourth", "s to the 4", "s^4", "s4", "s⁴", "ssss", "four s", "fourth power", "s applied four times", "four applications of s", "four quarter turns", "four quarter-turns", "s squared is z", "s squared equals z", "s squared gives z", "z squared", "s four times", "quarter turn so 4", "quarter turn so four", "4 quarter turns", "four of them", "s gates go all the way", "doing s four times", "s has order four", "order four", "s^2=z", "z twice", "z z", "every s turns", "s is a 90", "s gates cancel to nothing"],
        missingFeedback:
          "You have a verdict. Now justify the middle of the circuit: say what that run of identical gates multiplies out to.",
        anchors: {
          "s⁴": "The superscript is the form the lesson prints and the form a student copying it types. It survives normalization as the bare letter s, so the raw glyph is what is being tested.",
          "s4": "Normalizes to a single two-character token, matched whole rather than as a prefix. It is here to catch the student who types S4 on a keyboard without a superscript.",
        },
      },
      {
        phrases: ["h squared", "self-inverse", "self inverse", "own inverse", "hh=i", "hh = i", "h twice", "h^2", "h² is the identity", "h² = the identity", "two h gates", "outer h", "h cancel", "h times h", "h then h", "hadamard twice", "two hadamards", "hadamards cancel", "h undoes itself", "h undoes", "h h is also", "hh is", "hh which", "then hh", "h and h", "h h = i", "h h = 1", "h2=i", "h2 = i", "h two times", "hadamard applied twice", "hadamards undo", "two h", "h gates put it back", "h has order two", "order two", "only h h"],
        missingFeedback:
          "You have dealt with the middle. Now deal with the two gates on either end: name the earlier fact about that gate which finishes the argument.",
      },
    ],
    // "The friend is right because S^4 is I and H^2 is I" is all verdict,
    // formulae and grammar, which reads as a list of key words to the checker.
    symbolicProofs: [["friend is right", "s^4 is I", "h^2 is I"], ["S squared is Z", "Z squared is I", "Hadamards cancel"]],
    incorrectFeedback: "Six gates can add up to nothing, and the algebra decides whether these do. Earlier lessons supply both pieces: the number of S applications that return the identity exactly, and what a pair of H gates in a row amounts to. Quote both, then multiply.",
    partialFeedback: "State exactly what the middle block of gates comes to, and what the two outer ones come to, then combine.",
    modelAnswers: [
      "The friend is right. S to the fourth is exactly I, so the four middle gates come to nothing, and H is its own inverse, so the two outer H gates cancel as well. The whole circuit acts as the identity.",
      "Yes, the claim holds. Four S gates in a row give S^4 = I, and then you are left with H twice, and H squared is the identity, so the net effect is the identity.",
    ],
  },
  hints: [
    { text: "The Quantum Gates lesson states the exact number of S applications that return the identity exactly, not just up to a phase. Look it up." },
    { text: "Count the S gates in the middle of this circuit and compare with that number. What is left between the two gates on either end?" },
    { text: "Now the pair on the ends. Recall whether H undoes itself, and finish the simplification." },
  ],
  solution: {
    steps: [
      { description: "$S^4=I$ exactly (from Quantum Gates: two quarter-turns give a half-turn, $S^2=Z$; two more give a full turn, $S^4=I$)." },
      { description: "So the middle four $S$ gates act as the identity: $H\\,S^4\\,H = H\\,I\\,H = H^2$." },
      { description: "$H$ is its own inverse, $H^2=I$, so the whole six-gate circuit is exactly the identity." },
    ],
    finalAnswer: "The friend is right: $S^4 = I$ exactly, so the four middle gates come to the identity, and H is its own inverse, so the two outer gates cancel as well. The whole circuit is the identity.",
  },
  explanation: {
    correctIdea: "$S^4 = I$ is an exact matrix identity (not just 'up to global phase'), so four $S$ gates in a row cancel outright, and $H^2 = I$ finishes the job.",
    whyCorrect: "Written as one product, the circuit is $H\\,S^4\\,H = H\\,I\\,H = H^2 = I$.",
    whyWrong: [
      "Assuming the claim must be false because six gates look as though they should do something. A circuit's net effect is the operator product, which can be the identity however many gates it contains.",
      "Confusing $S^4 = I$ with a case that holds only up to global phase. No phase subtlety arises here: $S^4$ is I itself.",
    ],
  },
};
