import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const whatTheCatWasMeantToShow: MultipleChoiceProblem = {
  meta: {
    slug: "what-the-cat-was-meant-to-show",
    title: "What the Cat Was Meant to Show",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/schrodingers-cat-and-measurement",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "multiple-choice",
    tags: ["schrodingers-cat", "measurement"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/schrodingers-cat-and-measurement"],
  },
  question: {
    type: "multiple-choice",
    prompt: "What did Schrödinger want to show in 1935 with the cat in the box?",
    options: [
      { id: "a", text: "That a cat in a closed box is alive and dead at the same time until a person looks at it." },
      { id: "b", text: "That quantum theory gives wrong chances for radioactive decay." },
      { id: "c", text: "That taking the wavefunction as a full, literal picture of large things leads to an absurd result." },
      { id: "d", text: "That the cat's own awareness decides which result happens." },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "c",
    optionFeedback: {
      a: "This is how the story is often told. Look at the words with which he introduces the case, and ask whether someone who believed the result would call it that.",
      b: "He uses the chance of decay as quantum theory gives it, and does not dispute it. His doubt is about something else: what the wavefunction says about the things in the box.",
      d: "The cat's awareness plays no part in his text. He only asks that the cat cannot reach the device. Ask what conclusion he draws from the whole chain.",
    },
    defaultIncorrectFeedback: "Think about why he called the case ridiculous, and what has to be given up if the result is not acceptable.",
  },
  hints: [
    { text: "He introduces the box with the words \"One can even set up quite ridiculous cases.\"" },
    { text: "An argument can start from an assumption, follow it to a result nobody accepts, and turn back to the assumption. What is the assumption here?" },
  ],
  solution: {
    steps: [
      { description: "He starts from the idea that the wavefunction is a literal, blurred picture of the real state of things. Inside an atom this does not bother us." },
      { description: "The counter, the hammer and the flask pass the blur on to a cat. The wavefunction of the whole box then contains a living and a dead cat in equal parts." },
      { description: "He finds this result ridiculous, and concludes that the blurred picture cannot be accepted so naively as a picture of reality." },
    ],
    finalAnswer: "He argued that taking the wavefunction as a full, literal picture of large things leads to an absurd result.",
  },
  explanation: {
    correctIdea: "The cat is an argument against a way of reading the wavefunction. It is not a claim about cats.",
    whyCorrect:
      "He wrote that such cases prevent us from \"so naively accepting as valid a 'blurred model' for representing reality\".",
    whyWrong: [
      { optionId: "a", text: "Takes the absurd result of the argument for its conclusion." },
      { optionId: "b", text: "Puts the doubt in the wrong place. The chances of decay are not in question." },
      { optionId: "d", text: "Brings in an idea about minds that the passage does not contain." },
    ],
  },
};
