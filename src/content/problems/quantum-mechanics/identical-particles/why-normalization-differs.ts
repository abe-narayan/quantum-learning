import type { ConceptualProblem } from "@/lib/problems/types";

export const whyNormalizationDiffers: ConceptualProblem = {
  meta: {
    slug: "why-normalization-differs",
    title: "Why the Normalization Constant Isn't Always 1/√2",
    course: "identical-particles",
    lesson: "quantum-mechanics/identical-particles/bosons-and-fermions",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["bosons-fermions", "conceptual"],
    prerequisites: ["quantum-mechanics/identical-particles/bosons-and-fermions"],
  },
  question: {
    type: "conceptual",
    prompt: "The textbook constant for $|a\\rangle\\otimes|b\\rangle  +|b\\rangle\\otimes|a\\rangle$ is $1/\\sqrt{2}$. Say when that constant is right, why it is wrong when $a = b$, and what it has to be there.",
    placeholder: "A fixed 1/√2 factor would be correct only when...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["orthogonal", "orthagonal", "distinct", "different states", "states are different", "states are the different", "not equal", "a and b differ", "a and b are different", "two different", "<a|b>=0", "orthonormal", "do not overlap", "dont overlap", "a is not b", "a not b", "totally different", "completely different", "different from each other"],
        missingFeedback:
          "Say when the textbook constant is actually the right one. There is a condition on the two single-particle states.",
      },
      {
        // The constant at a = b. Naming the case alone repeats the question, and
        // the length 2 alone is not the constant. "½" is matched as written: as
        // words, "1/2" would also be found in "1/sqrt(2)".
        phrases: ["½", "one half", "a half", "0.5", "divide by 2", "should be half", "must be half", "must be a half", "constant is half", "halve", "by a half", "divide by two"],
        anchors: { "½": "the constant as a student types it, 1/2" },
        missingFeedback:
          "You have the case where the fixed factor works. Now say what happens in the case it does not cover, and what the constant has to be there instead.",
      },
    ],
    incorrectFeedback: "A common first answer is that the constant is 'just a convention', which is not a physics reason. Compute the length of the symmetric combination in two situations, one where the two labels name unrelated vectors and one where they name the same vector, and compare the two answers.",
    partialFeedback: "Now say what the norm actually is in the $a = b$ case for the symmetric combination.",
    modelAnswers: [
      "1/sqrt(2) is only right when a and b are two different orthogonal states. If a equals b the symmetrized vector is 2|a>|a>, whose norm is 2, so the correct constant is 1/2 and a hardcoded 1/sqrt(2) would leave it with norm sqrt(2) rather than 1.",
      "The fixed factor assumes the two single-particle states are distinct and orthogonal, so the cross terms vanish. At a equals b the cross terms no longer vanish, so the norm is 2 and the constant has to be 1/2.",
    ],
  },
  hints: [
    { text: "Take $a$ and $b$ to name two vectors with zero overlap, and expand $\\lVert\\,|a\\rangle\\otimes|b\\rangle +|b\\rangle\\otimes|a\\rangle\\,\\rVert^2$. Of its four terms, two are cross terms. Do they survive?" },
    { text: "Now set $b = a$ and redo the same expansion. Does the sum still consist of two terms with zero overlap, or does it collapse onto one?" },
    { text: "Compare the two norms you just computed. Only one of them is $\\sqrt{2}$, so ask what a hardcoded $1/\\sqrt{2}$ would leave behind in the other case." },
  ],
  solution: {
    steps: [
      { description: "For orthogonal, individually-normalized $a \\ne b$, the unnormalized sum $|a\\rangle\\otimes|b\\rangle +|b\\rangle\\otimes|a\\rangle$ has norm exactly $\\sqrt{2}$ (its two terms are orthogonal unit vectors), so dividing by $\\sqrt{2}$ is correct." },
      { description: "For $a = b$, the sum becomes $2|a\\rangle\\otimes|a\\rangle$, which has norm exactly 2, not $\\sqrt{2}$, so a fixed $1/\\sqrt{2}$ factor would leave this case unnormalized, at norm $\\sqrt{2}$ rather than 1." },
      { description: "Normalizing by the actual norm of the constructed vector handles both cases with one rule, rather than needing a special-cased formula for $a = b$." },
    ],
    finalAnswer: "$1/\\sqrt{2}$ is correct only when $a$ and $b$ are orthogonal; at $a = b$ the correct normalization constant is 1/2. Normalizing by the vector's actual norm handles both.",
  },
  explanation: {
    correctIdea: "The constant $1/\\sqrt{2}$ was derived assuming the two single-particle states are orthogonal.",
    whyCorrect: "The $1/\\sqrt{2}$ comes from two cross terms vanishing, which happens only when the two single-particle states are orthogonal. Computing the norm from the vector that was actually built covers the coincident case without a branch.",
    whyWrong: ["Assuming $1/\\sqrt{2}$ always applies would produce an unnormalized (and therefore physically wrong) state whenever $a = b$."],
  },
};
