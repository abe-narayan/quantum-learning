export type ValidationStatus = "correct" | "incorrect" | "partial";

export type ValidationResult = {
  status: ValidationStatus;
  /** Short, non-punitive feedback. Never the solution itself. */
  message: string;
  /** Nothing gradable was entered, so `message` says what to type and no
   *  verdict is shown. */
  unread?: true;
  /** Shown instead of the verdict word, where the check was not a grading:
   *  a phrase match on free text. */
  heading?: string;
  /**
   * One extra line the *grader* knows and the authored message cannot: a fact
   * about this submission or this check rather than about this problem.
   *
   * `validateNumeric` sets it on a correct answer that was accepted by
   * tolerance rather than typed exactly, where the exact value is information
   * the reader does not otherwise get. `validateAnswer` sets it on a matched
   * free-text answer, to say what the checker did and did not read.
   *
   * Always composed at runtime and therefore always plain text: it can carry
   * no `$…$` and needs no entry in `ProblemMath["feedback"]`, which is keyed
   * by authored strings. `Feedback` renders it through the same plain-text
   * path as every other composed message. See `renderProblemMath.ts`.
   */
  note?: string;
};
