/**
 * What counts as the same word. A visitor writes "grovers", "normalisation" and
 * "eigenvalue"; the site writes "Grover’s", "normalization" and "eigenvalues".
 * Both sides go through the forms below, so a rule only has to be consistent,
 * not to give good English: "noise" and "noize" may both become "noize".
 *
 * Pure and without imports: the index generator loads it under plain Node.
 */

const IRREGULAR: Record<string, string> = {
  matrices: "matrix",
  vertices: "vertex",
  indices: "index",
  bases: "basis",
  axes: "axis",
  spectra: "spectrum",
  series: "series",
  maths: "math",
  mathematics: "math",
  mathematical: "math",
};

/** One spelling for a word in the singular or plural, in British or American
 *  spelling, with or without its apostrophe. Takes a folded word. */
export function normalWord(folded: string): string {
  const word = folded.replaceAll("'", "");
  if (Object.hasOwn(IRREGULAR, word)) return IRREGULAR[word];
  let normal = word;
  if (normal.length > 3 && /[^sui]s$/.test(normal)) {
    normal = /[^aeiou]ies$/.test(normal)
      ? `${normal.slice(0, -3)}y`
      : normal.replace(/(ch|sh|x)es$/, "$1").replace(/s$/, "");
  }
  normal = normal.replace(/([^aeiou])ied$/, "$1y"); // copied
  if (normal.length < 5) return normal;
  return normal
    .replace("schroe", "schro") // schroedinger, but not theroem or noether
    .replace(/is(e|ed|er|ing|ation|able)$/, "iz$1")
    .replace(/ys(e|ed|er|ing)$/, "yz$1")
    .replace(/(..)our(ed|ing|al|able|)$/, "$1or$2")
    .replace(/([aeiou][a-z]*[aeiou])ll(ing|ed|er)$/, "$1l$2") // tunnelling, not falling
    .replace(/([^aeiou])tre$/, "$1ter"); // centre
}

const ENDINGS =
  /(?:izations?|izing|ized|izer|ize|ations?|itions?|ating|ated|ators?|ative|ate|ements?|ments?|ions?|ness|ances?|ences?|ants?|ents?|ings?|ed|ers?|ors?|ly|al|e)$/;

/** The part shared by "measure", "measuring" and "measurement". Weaker evidence
 *  than `normalWord`, and scored so. */
export function rootOf(normal: string): string {
  if (normal === "radiation") return normal; // no form of "radial"
  const root = normal.replace(ENDINGS, "").replace(/([^aeiouls])\1$/, "$1");
  return root.length >= 3 ? root : normal;
}

/** Whether a longer word is only another form: "factoring" of "factor", but not
 *  "barrier" of "bar". Catches what `rootOf` takes too much off. */
export function isLongerForm(word: string, start: string): boolean {
  return word.startsWith(start) && word.slice(start.length).replace(ENDINGS, "") === "";
}

/** The words of a folded text. Notation such as `|0>` falls apart here and is
 *  matched as written instead (`containsToken` in ./match.ts). */
export function wordsOf(folded: string): string[] {
  // A word may hold an apostrophe, but a quotation mark is no part of it.
  return folded.match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu) ?? [];
}

/**
 * Words that say how something is asked, not what it is about. Left out of a
 * search unless nothing else was typed.
 */
const FUNCTION_WORDS = new Set(
  (
    "a about above actually after again all almost also always am an and another any anybody anyone " +
    "anything are around as ask at be because been before being between both but by came can cannot cant cause causes " +
    "certain come could de did didnt do does doesnt doing done dont each effect effects either else enough even ever every " +
    "everybody everyone everything exactly explain explained define describe difference different easily " +
    "find for from gave get gets getting give given gives go goes going good got had happen happened happens " +
    "has have having he hear heard hearing help her here him his how human humans i id if im ive in into is isnt it its just keep kind know let " +
    "lets like look looking looks made make makes making many may maybe me mean meaning means might more most " +
    "much must my need needed needs never no nobody not of off often on once one only or other our out over people person please " +
    "possible professor put quite rather real really right same said say says see seem she should show simple simply so some somebody " +
    "someone something still such take takes tell terms than that the their them then there these they thing things " +
    "think this those through to too truly try under up us use used uses using versus very via vs want was way " +
    "we went were what whats when where whether which while who whom whos why will with within without " +
    "wont work working works would yet you your"
  ).split(" ")
);

const bare = (word = "") => word.replace(/'|[?!.,]+$/g, "");

export function isFunctionWord(word: string): boolean {
  return FUNCTION_WORDS.has(bare(word));
}

/** The smallest words. What stands after one is a thing: "a well". */
const SMALL_WORDS = new Set("a an the of in to and or for on at by is are".split(" "));

/** The words that carry meaning, by the words around them as well: "well" is
 *  nothing after "how" and a potential after "square", and "step by step" says
 *  how something is asked. */
export function tellingWords(words: string[]): string[] {
  const plain = words.map(bare);
  return words.filter((_, at) => {
    const [word, before] = [plain[at], plain[at - 1] ?? ""];
    if (word === "well") return !FUNCTION_WORDS.has(before) || SMALL_WORDS.has(before);
    if (before === "by" && plain[at - 2] === word) return false;
    if (plain[at + 1] === "by" && plain[at + 2] === word) return false;
    return !FUNCTION_WORDS.has(word);
  });
}

/** `words` without the function words, or all of them when that leaves none:
 *  "About" is the name of a page. */
export function contentOf(words: string[]): string[] {
  const content = tellingWords(words);
  return content.length > 0 ? content : words;
}

/** The words a name cannot do without. "Not gate" is no name for every gate,
 *  so where one word would be left the small ones alone are dropped. */
export function nameWords(words: string[]): string[] {
  const content = contentOf(words);
  return content.length > 1 ? content : words.filter((word) => !SMALL_WORDS.has(word));
}
