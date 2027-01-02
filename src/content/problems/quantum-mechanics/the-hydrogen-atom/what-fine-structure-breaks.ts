import type { ConceptualProblem } from "@/lib/problems/types";

export const whatFineStructureBreaks: ConceptualProblem = {
  meta: {
    slug: "what-fine-structure-breaks",
    title: "What Specifically Does Fine Structure Break?",
    course: "the-hydrogen-atom",
    lesson: "quantum-mechanics/the-hydrogen-atom/fine-structure-introduction",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["fine-structure", "conceptual"],
    prerequisites: ["quantum-mechanics/the-hydrogen-atom/fine-structure-introduction"],
  },
  question: {
    type: "conceptual",
    prompt: "Name the specific result from Hydrogen Energy Levels that the leading relativistic and spin-orbit corrections modify, and explain in one sentence what the spin-orbit term adds that makes the energy depend on a different quantum number.",
    placeholder: "Fine structure breaks the result that...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["l-independence", "independent of l", "same energy regardless of l", "doesn't depend on l", "degeneracy in l", "l degeneracy", "same energy for all l", "same energy for every l", "old result depends only on n", "earlier result depends only on n", "no longer depends only on n", "no longer depends on n alone", "not only on n", "not just on n", "not just n", "e only depends on n", "e depends only on n", "energy only depends on n", "bohr formula", "13.6", "just on the principal", "only on the principal", "same for all l", "same for every l", "only cares about n", "cares only about n", "depends only on n", "depend only on n", "only on n", "n only", "on n alone", "only n", "only principal", "only the principal", "n-only", "same shell same energy", "had one energy", "not care about l", "1/n^2", "1/n²", "degeneracy of same n", "same n no longer", "only depends on the shell", "shell number", "accidental degeneracy","degeneracy of the coulomb", "gross structure"],
        missingFeedback:
          "Name the specific earlier result that gets modified. It is a statement about what $E_n$ does and does not vary with.",
      },
      {
        // "spin-orbit" alone is in the prompt, so it is not evidence.
        phrases: ["l dot s", "l·s", "l.s", "spin couples to", "couples the spin", "coupling of spin", "couple spin", "spin talks", "spin joins", "electron spin", "little magnet", "total angular momentum", "quantum number j", "depends on j", "depend on j", "dependence on j", "dependence in j", "on j", "by j", "j matters", "j counts", "j count","brings in j", "different j", "j dependence", "need j", "renders j", "j splits"],
        missingFeedback:
          "You have the result that breaks. Now say what including spin introduces, and what quantity the energy comes to depend on instead.",
      },
    ],
    incorrectFeedback: "Naming 'fine structure' restates the question. Two specific things are wanted: the earlier formula whose degeneracy is lifted, quoted precisely enough that someone could point to it, and the term in the Hamiltonian that lifts it.",
    partialFeedback: "One of the two is there. Supply the other: either quote the earlier formula precisely, or name the interaction term that has to be added once the electron carries an intrinsic angular momentum of its own.",
    modelAnswers: [
      "It breaks the l-independence of E_n: in the plain Coulomb result the energy is the same regardless of l. Once you include spin, spin-orbit coupling adds a term proportional to L dot S, so the energy depends on total angular momentum rather than just n.",
      "Fine structure modifies the result that the energy is independent of l. Including electron spin brings in spin orbit coupling, which couples the spin to the orbital motion and splits the levels.",
    ],
  },
  hints: [
    { text: "Go back to the Hydrogen Energy Levels formula and read off which quantum numbers appear in it and which do not." },
    { text: "Adding spin to the electron gives the atom a second angular momentum. Ask what new term in the Hamiltonian a pair of angular momenta in the same system makes possible." },
    { text: "That term's value depends on how the two are oriented relative to each other. Say which quantum number now labels the states, and what happens to two states that share n and l but differ in it." },
  ],
  solution: {
    steps: [
      { description: "Fine structure breaks the exact $l$-independence of $E_{n}$ established in Hydrogen Energy Levels." },
      { description: "Including electron spin introduces a spin-orbit coupling term proportional to $L\\cdot S$." },
      { description: "This forces the good quantum number to become total angular momentum j (from L and S combined, via Addition of Angular Momentum), and states of the same n but different j pick up slightly different energies, which breaks the pure l-independence." },
    ],
    finalAnswer: "Fine structure breaks the exact $l$-independence of $E_n$, because spin-orbit coupling $(\\propto L\\cdot S)$ makes the energy depend on total angular momentum $j$, not just $n$.",
  },
  explanation: {
    correctIdea: "Fine structure breaks the exact $l$-independence of $E_n$. Spin-orbit coupling adds a term in $\\vec L\\cdot\\vec S$, and the energy then depends on $j$ as well as $n$.",
    whyCorrect: "Spin-orbit coupling introduces $L\\cdot S$, which is not diagonal in the separate $m_l$ and $m_s$ basis but is diagonal in $j$. So the energy stops being a function of $n$ alone: it now depends on $j$. Spin-orbit coupling by itself still depends on $l$ as well, and once the relativistic kinetic and Darwin terms are added the sum is a function of $n$ and $j$. Either way the pure $l$-independence is lost.",
    whyWrong: ["Vaguely stating 'fine structure changes the energy levels' without naming the specific $l$-independence result or the $L\\cdot S$ mechanism misses the lesson's actual point."],
  },
};
