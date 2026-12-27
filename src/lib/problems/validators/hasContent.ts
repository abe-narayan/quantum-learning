/** A letter or a digit somewhere: "?" on its own is a question, not an answer.
 *  In its own file because the page needs it while drawing, and the graders
 *  only once the reader answers. */
export function hasContent(rawAnswer: string): boolean {
  return /[\p{L}\p{N}]/u.test(rawAnswer);
}

/** An answer the grader could not read ("3/4" in a number field) is not an
 *  attempt either: it is not recorded and does not open the solution. */
export function countsAsAttempt(rawAnswer: string, result: { unread?: true }): boolean {
  return hasContent(rawAnswer) && !result.unread;
}
