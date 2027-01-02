import type { ConceptualProblem } from "@/lib/problems/types";

export const whyTestingBasisStatesIsntEnough: ConceptualProblem = {
  meta: {
    slug: "why-testing-basis-states-isnt-enough",
    title: "A Device That Clones |0⟩ and |1⟩",
    course: "quantum-gates-and-circuits",
    lesson: "quantum-computing/quantum-gates-and-circuits/the-no-cloning-theorem",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["no-cloning", "linearity", "unknown-state"],
    prerequisites: ["quantum-computing/quantum-gates-and-circuits/the-no-cloning-theorem"],
  },
  question: {
    type: "conceptual",
    prompt:
      "A friend argues: \"A cloning device only needs to copy $|0\\rangle$ and $|1\\rangle$ correctly, since those are the only 'real' classical states, so testing it on those two is enough to call it a working cloner.\" Explain what is wrong with this reasoning, addressing why handing the device an unknown qubit, rather than $|0\\rangle$ or $|1\\rangle$ alone, is what the no-cloning theorem's proof exploits.",
    placeholder: "A cloning device has to work on any input state, since...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      // The prompt itself says the input is unknown, so no group asks for that.
      {
        phrases: ["linear", "linearity", "rules already decide", "already decide what", "fixes the rest", "fixes what happens", "determines the action", "determines what it does", "act on each part", "sum of the outputs"],
        missingFeedback:
          "You have said the device must handle inputs nobody named in advance. Now name the property of quantum operations that removes any freedom to behave differently there.",
      },
      {
        phrases: ["contradiction", "fails", "fail on", "breaks", "failure", "entangle", "entanglement", "ties the two", "tying the two", "bell state", "not two copies", "not two", "not a copy", "not a clone", "instead of copied", "instead of cloned", "instead of making", "cannot copy", "cant copy", "no freedom", "gets them wrong", "there is wrong", "which is wrong", "wrong answer", "wrong for a copy", "differs from the required", "00 plus 11", "a|00>+b|11> rather than", "not psi tensor psi", "not plus plus", "doesnt mean it works", "doesnt copy"],
        missingFeedback:
          "You have named the property. Now finish it: say what that property does to the device's behavior on a superposition, once its behavior on the two basis states is pinned.",
      },
    ],
    incorrectFeedback:
      "Testing a cloner on more states is a fair demand, but it stops short of the argument. Two moves finish it: say what a cloner is for, given that its input is not announced in advance, and then use the one property every quantum device has to show that its behavior on the two basis inputs already settles everything else.",
    partialFeedback:
      "You're partway there. Join the two halves explicitly: the fact that the device is not told what it is copying, and the mathematical property every quantum operation has. Then say what the combination leaves the device free to do on a mixed input, and whether that is enough.",
    modelAnswers: [
      "A cloner's actual job is to copy an unknown, arbitrary state, not just the two basis states. Because the operation has to be linear, fixing its behavior on |0> and |1> already determines what it does to any superposition, and what it is forced to do there is not a copy. That is exactly the contradiction the no-cloning proof exploits.",
      "Testing |0> and |1> tests nothing about the hard case. Linearity means the device's action on any state is already determined by its action on the basis states, so a superposition input makes it fail.",
    ],
  },
  hints: [
    { text: "A cloner is used precisely when nobody has told the device what state it is holding. Write down what that requires of the device." },
    { text: "A cloner built from quantum gates is a unitary. Name the mathematical property that matters here, in one word." },
    { text: "Fix the device's behavior on the two basis inputs. That property now dictates its behavior on every combination of them. Check whether the dictated behavior is the copy you wanted." },
  ],
  solution: {
    steps: [
      { description: "A cloner's whole purpose is to work on a state that isn't known in advance; a device only tested on $|0\\rangle$ and $|1\\rangle$ hasn't been tested on the actual use case." },
      { description: "Because a unitary is linear, fixing a device's output on $|0\\rangle$ and $|1\\rangle$ already fixes, with no remaining freedom, its output on every superposition of them." },
      { description: "That forced output (an entangled state, as the forced-clone calculation in the No-Cloning lesson shows) never matches what correct cloning of the superposition would require, so the device fails exactly where it matters." },
    ],
    finalAnswer:
      "Testing only $|0\\rangle$ and $|1\\rangle$ checks nothing about the device's real job (cloning an unknown, arbitrary state); linearity means that behavior is already enough to guarantee failure on superpositions, which is precisely what the proof demonstrates.",
  },
  explanation: {
    correctIdea:
      "A device's job is to clone states nobody has told it in advance, and linearity removes any freedom to \"patch\" its behavior on superpositions after fixing its behavior on the basis states.",
    whyCorrect:
      "The no-cloning proof's entire force comes from combining \"must work for an arbitrary unknown input\" with \"must be linear\". Drop either requirement and cloning becomes possible: a device that measures a known classical bit and republishes it is not bound by this argument.",
    whyWrong: [
      "\"Classical states are the only real ones\" begs the question: a cloner is useful only because quantum states can be unknown superpositions, not classical bits in disguise.",
    ],
  },
};
