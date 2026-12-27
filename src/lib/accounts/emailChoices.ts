/**
 * The words beside each email checkbox. The form shows them and the server
 * stores them with each choice, so the record says what the reader agreed to.
 * Safe in the browser. Change the words here and nowhere else.
 */
import type { EmailPrefs } from "./types";

export const EMAIL_CHOICE_WORDING: Record<keyof EmailPrefs, string> = {
  progress: "Email me a summary of my progress on Mondays.",
  reviews: "Email me on Thursdays when problems are ready to review and I haven’t met my weekly goal.",
  lessons: "Email me when new lessons are added, at most once a month.",
};
