import type { MultipleChoiceQuestion, Problem } from "../types";
import type { ValidationResult } from "./types";
import { validateMultipleChoice } from "./multipleChoice";
import { validateNumeric } from "./numeric";
import { hasContent } from "./hasContent";
import { conceptualContextFor, validateConceptual } from "./conceptual";

export type { ValidationResult } from "./types";

/**
 * Dispatches to the type-specific validator. `problem.answer.type` is a
 * genuine discriminant of the `Answer` union so it narrows `problem.answer`
 * cleanly; `problem.question` is cast alongside it because TypeScript's
 * control-flow analysis narrows only the property actually switched on
 * (`problem.answer`), not sibling properties of the same union member —
 * `question.type` and `answer.type` are kept in lockstep by construction,
 * and `registry.test.ts` asserts that invariant for every authored problem
 * so a mismatch fails fast in tests, not silently here.
 */
export function validateAnswer(problem: Problem, rawAnswer: string): ValidationResult {
  if (rawAnswer.trim() !== "" && !hasContent(rawAnswer)) {
    return { status: "incorrect", message: "Stuck? Take a hint below, or type your best guess.", unread: true };
  }
  const result = gradeAnswer(problem, rawAnswer);
  if (result.status !== "correct") return { ...result, message: feedbackWording(result.message, problem.answer.type) };

  // The success path's own content, and the reason it is applied here rather
  // than inside the three validators: `explanation.correctIdea` is a property
  // of the *problem*, and this is the only function that holds one. Nothing
  // about grading changes — `gradeAnswer` has already decided — this only
  // replaces what a correct answer is told.
  //
  // WHY IT NEEDED REPLACING. `Feedback` prints "Correct" as the result
  // heading, and the numeric and multiple-choice validators both returned the
  // message "Correct.", so the whole of the success screen was:
  //
  //     Correct
  //     Correct.
  //
  // A *wrong* answer to the same problem got a sentence naming the specific
  // mistake ("0.96 is |β|, the amplitude's magnitude. The Born rule squares
  // it.") plus a block of onward links. Getting it right was strictly the
  // poorer experience: less to read, and fewer places to go. That is backwards.
  //
  // `correctIdea` is the right source and it costs no new authoring: all 556
  // problems already have one, it is written as a plain statement of the idea
  // rather than as praise (which this site does not do), and it is the same
  // sentence `SolutionPanel` shows — so a reader who then opens the solution
  // finds the message they were just given at the top of it, which reads as
  // confirmation rather than repetition.
  //
  // It is an *authored* string, so unlike every other message the validators
  // produce it can carry `$…$` and must be reachable from
  // `renderProblemMath`'s `authoredFeedback`, or a correct answer to one of
  // the 11 problems whose `correctIdea` contains math would be answered with
  // LaTeX source. That is the failure `feedbackMath.test.ts` exists for, and
  // it covers this field.
  const correctIdea = problem.explanation?.correctIdea?.trim();
  const shown = correctIdea ? { ...result, message: correctIdea } : result;
  return problem.answer.type === "conceptual" ? { ...shown, note: PHRASES_ONLY } : shown;
}

/** A matched free-text answer may still argue the opposite. */
const PHRASES_ONLY = "The checker matches key phrases. Compare your argument with the worked solution.";

/** Opening sentences that say what the reader wrote or how far they got:
 *  "You have named ...", "'The wire does nothing' is ...", "One half is there." */
const ABOUT_THE_ANSWER: readonly RegExp[] = [
  // "You have n bits of freedom" is about the mathematics.
  /^(?:You(?:'ve|'re| (?:have(?! n )|are|named|made|set|know|identified|described|covered|reported|located|noticed|said))|Your|Good)\b/,
  /^Both halves of what you/,
  /^['‘]/,
  /^(?:Calling|Saying|Concluding|Checking|Naming|Describing|Asserting|Restating|Quoting|Stating|Explaining|Citing|Testing|Proving)\b/,
  /^(?:The mistake|One generator down|That is half)\b/,
  /^(?:The|One|Half|Part|Some|What|Where|That)\b[^.:;?]*\b(?:is|are) (?:there|covered|done|named|located|identified|stated|described|dealt with|present|right|correct|in place|on the page|pinned)\b/,
];

const SENTENCE_BREAK = /(?<=[.!?]['’]?)\s+(?=['‘A-Z$])/;

/**
 * An authored wrong-answer message as it is shown. A keyword match cannot know
 * what the reader argued, so free-text feedback starts at its first sentence
 * about the physics; the heading says what was not found. An opening verdict
 * word repeats that heading.
 */
export function feedbackWording(message: string, type: Problem["answer"]["type"]): string {
  const shown = message.replace(/^Not quite\. /, "");
  if (type !== "conceptual") return shown;
  const sentences = shown.split(SENTENCE_BREAK);
  while (sentences.length > 1 && ABOUT_THE_ANSWER.some((form) => form.test(sentences[0]))) sentences.shift();
  return sentences.join(" ").replace(/^Now,? (\w)/, (_, first: string) => first.toUpperCase());
}

/** The grading itself, unchanged: dispatch by type and return the verdict. */
function gradeAnswer(problem: Problem, rawAnswer: string): ValidationResult {
  switch (problem.answer.type) {
    case "multiple-choice":
      return validateMultipleChoice(problem.question as MultipleChoiceQuestion, problem.answer, rawAnswer);
    case "numeric":
      return validateNumeric(
        problem.answer,
        rawAnswer,
        problem.question.type === "numeric" ? problem.question.inputHint : undefined
      );
    case "conceptual":
      // The problem's own prompt, hints, and feedback are handed to the
      // grader so that pasting them back cannot score full marks — see
      // `conceptual.ts` §5. This is the only caller that has them, which is
      // why the context is a parameter rather than something the validator
      // reaches for.
      return validateConceptual(problem.answer, rawAnswer, conceptualContextFor(problem));
  }
}
