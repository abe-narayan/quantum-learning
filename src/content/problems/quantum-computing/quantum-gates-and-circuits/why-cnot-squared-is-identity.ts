import type { ConceptualProblem } from "@/lib/problems/types";

export const whyCnotSquaredIsIdentity: ConceptualProblem = {
  meta: {
    slug: "why-cnot-squared-is-identity",
    title: "Applying CNOT Twice",
    course: "quantum-gates-and-circuits",
    lesson: "quantum-computing/quantum-gates-and-circuits/controlled-gates-and-cnot",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "conceptual",
    tags: ["cnot", "reversibility"],
    prerequisites: ["quantum-computing/quantum-gates-and-circuits/controlled-gates-and-cnot"],
  },
  question: {
    type: "conceptual",
    prompt: "Explain, without matrix multiplication, why applying CNOT twice in a row always returns a state to where it started.",
    placeholder: "Explain in a sentence or two...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      // Bare "two" and bare "target" made both groups free on a question whose
      // prompt is already about a two-qubit control/target gate: "CNOT is a
      // two-qubit gate with a control and a target" used to grade as fully
      // correct. Each phrase now carries part of the argument itself.
      {
        phrases: ["control never changes", "control is unchanged", "control does not change", "control doesn't change", "control stays", "control is left alone", "control untouched", "leaves the control alone", "leaves the control untouched", "leaves the control unchanged", "does not touch the control", "never touches the control", "touches only the target", "acts only on the target", "changes only the target", "same control value", "control still holds", "control doesnt change", "doesnt touch the control", "doesn't touch the control", "doesnt change the control", "if control is 0", "if the control is 0", "when the control is 1", "when control is 1", "left alone twice or", "doesnt change so the target", "never gets changed", "control never", "control is invariant", "control is never altered", "control bit is not modified", "control bit stay same", "control bit stays", "bit you never touch", "switch that decides", "control just sits", "same condition", "condition same", "condition does not change", "same control", "same bit to decide", "if the first is 0", "if first is 0", "if the first is 1", "when the top one is 1", "top one stays", "first one stays", "first bit stays", "first qubit never", "xor with the first", "t xor c", "t plus c", "if part does not change"],
        missingFeedback:
          "Look at the control qubit across the two applications, one basis state at a time. Say what CNOT does to its value, and therefore what the second application sees.",
      },
      {
        phrases: ["same decision", "same choice", "same reading", "flips back", "flip back", "flips it back", "undoes the flip", "undoes it", "flipped twice", "flips twice", "two flips cancel", "x applied twice", "x twice", "cancels out", "cancel out", "back to its original", "returns to its original", "flips two times", "flipped two times", "on the target two times", "which cancels", "undoes the first", "flipped back", "flipped again", "flips again", "flip two times", "flip twice", "twice undoes", "toggle twice", "x squared", "xor c xor c", "a xor a", "plus 2c", "zero or two times", "even number", "adding it twice", "nothing happens twice", "not two times", "noted two times", "flips the bottom back", "does again", "flipped twice or never", "either target flips", "two flips undo", "undo each other", "restoring it", "restores it"],
        missingFeedback:
          "You have settled what happens to the control. Now follow the target: say what happens to it on the first pass and on the second, in both of the cases the control can be in.",
      },
    ],
    // Every word of this full argument is in a phrase, so the checker reads
    // it as a list of key words.
    symbolicProofs: [["control never changes", "two flips undo each other"]],
    incorrectFeedback: "'CNOT is its own inverse' restates the claim. Argue it: on a basis state, say what CNOT does to the control's value, and then what that fact fixes about the decision the gate makes on its second run.",
    partialFeedback: "Say explicitly what happens to the control across the two applications, then what the target does on the second pass.",
    modelAnswers: [
      "On a basis state CNOT never touches the control, so the control still holds the same value on the second application and the gate makes the same decision both times. If it flipped the target the first time it flips it back the second time, and if it did not, nothing happens either way. By linearity the same holds for any superposition.",
      "On each basis state the control is unchanged by the gate, so both applications read the same control value. X applied twice is the identity, so the target either flips twice and cancels out or is left alone, the state returns to its original, and linearity carries this to every state.",
    ],
  },
  hints: [
    { text: "Take one basis state at a time. CNOT can flip only one of the two bits. Say which one, and what that means for the other when the gate runs a second time." },
    { text: "The gate's action is decided by reading the control. If the control has not moved, what can you say about the two readings?" },
    { text: "Both passes therefore read the same thing. Work out what a target that flipped on the first pass does on the second." },
  ],
  solution: {
    steps: [
      { description: "Start with a computational basis state. CNOT leaves the control bit as it is: only the target can change, and only when the control is 1." },
      { description: "Because the control's value is unchanged after the first CNOT, the second CNOT sees the exact same control value and makes the exact same decision." },
      { description: "If the target flipped on the first application, it flips again (identically) on the second, undoing the first flip. If it didn't flip the first time, it doesn't flip the second time either." },
      { description: "So every basis state comes back, and because CNOT is linear, so does every superposition of them. In a superposition the control qubit itself can change (CNOT turns $|+\\rangle|-\\rangle$ into $|-\\rangle|-\\rangle$), and the second application undoes that too." },
    ],
    finalAnswer: "On a basis state the control never changes, so both applications make the same decision. A target that flipped once flips back on the second application, and a target that did not flip stays put both times, so every basis state is returned and, by linearity, so is every superposition.",
  },
  explanation: {
    correctIdea: "Since CNOT leaves the control's basis value unchanged, two applications always make the identical flip-or-not decision on each basis state, and linearity extends that to every state.",
    whyCorrect: "A bit flipped twice returns to its original value; a bit left alone twice also keeps its original value. Either way, two applications cancel.",
    whyWrong: [
      "Assuming the second CNOT might behave differently ignores that on each basis state the control value, the only thing the flip depends on, is not altered by CNOT itself.",
    ],
  },
};
