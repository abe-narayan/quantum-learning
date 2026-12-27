import { tellingWords } from "./words";

/**
 * What a question is about. "How do quantum computers break encryption" and
 * "is light a wave or a particle" are what someone types who has never used a
 * documentation search box, and only some of those words name anything.
 *
 * Words such as "of" are left out of a plain query too (`contentOf` in
 * ./words.ts). The difference is that a question is reported back to the reader
 * as the words it was reduced to, and a plain query is not.
 */
const OPENERS = new Set(
  (
    "what whats how why when where who whos which is are was were can could do does did will would should " +
    "explain define describe tell i"
  ).split(" ")
);

/** The words of a question that name its subject, or `null` when `tokens` is
 *  no question or names nothing. */
export function stripQuestionStem(tokens: string[]): string[] | null {
  const words = tokens.map((token) => token.replace(/[?!.,]+$/, "")).filter(Boolean);
  if (words.length === 0 || !OPENERS.has(words[0].replace(/'/g, ""))) return null;
  const subject = tellingWords(words);
  return subject.length > 0 ? subject : null;
}
