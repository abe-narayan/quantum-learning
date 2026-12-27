import { lexiconOf, soundsOf } from "./lexicon";
import { matchesAllTokens, type SearchableEntry } from "./match";
import { normalWord } from "./words";

/**
 * The recovery pass: what to search for when the strict pass found nothing.
 *
 * `matchesAllTokens` is deliberately literal — every token must appear in the
 * entry's folded text or name its initialism — and that is the right contract
 * for the common path, because it is what keeps a good query from dragging in
 * near-misses. The cost is that a single mistyped letter ("entanglment") is a
 * hard zero, and a zero-result screen is the worst place on this site to fail:
 * search is how a reader recovers when they are lost, so it is the one surface
 * that must always offer a next move.
 *
 * So the fuzziness lives here: `correctWord` reads one word that stands nowhere
 * on the site as the one it was meant to be, and ./rank.ts answers with it at
 * once. `suggestCorrection` offers a whole query spelt right, where that still
 * found nothing.
 *
 * Pure and dependency-free for the same reason `match.ts` is — it must never
 * pull the glossary corpus into the client bundle (see
 * `src/lib/design/__tests__/clientBoundary.test.ts`).
 */

/**
 * Below this length a token is not worth correcting. At three characters an
 * edit distance of 1 reaches a third of the alphabet: "qec" is one edit from
 * "qed", "sec" and "qet", and guessing between them is worse than saying
 * nothing. It also protects the initialism channel `match.ts` added — short
 * all-caps tokens are usually names, not typos.
 */
const MIN_CORRECTABLE_LENGTH = 4;

/**
 * How far a token may be from a real corpus word before the suggestion stops
 * being a correction and starts being a different word. One edit for a short
 * token, two once the token is long enough that two edits are still a small
 * fraction of it ("entanglemnt" -> "entanglement" is two).
 */
const LONG_TOKEN_LENGTH = 8;
/** From here on a letter that should be double is not counted as missing. */
const MIN_DOUBLED_LENGTH = 7;
/** From here on a last word is long enough to be recognized half typed. */
const HALF_TYPED_LENGTH = 7;

/** With more unknown words than this a query is not misspelt, it is about
 *  something else, and each word costs a pass over the vocabulary. */
export const MAX_CORRECTED_WORDS = 6;

/** Longer than any word of the site by more than the distance allowed. */
const LONGEST_WORD = 40;

const maxDistanceFor = (token: string) => (token.length >= LONG_TOKEN_LENGTH ? 2 : 1);

/**
 * Optimal string alignment distance (Levenshtein plus adjacent transposition)
 * with an early bail-out at `max`.
 *
 * Transposition is included because it is the single most common real typo —
 * "entanglemnet", "qubti", "measuremnet" — and plain Levenshtein charges two
 * edits for it, which pushes exactly the errors people actually make past the
 * threshold. The length pre-check and the per-row bail mean a candidate that
 * cannot win costs almost nothing, which is what makes scanning a few thousand
 * vocabulary words per zero-result keystroke cheap.
 *
 * Returns `max + 1` for "further than max" rather than the true distance —
 * callers only ever compare against the threshold.
 */
export function boundedEditDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const rows = [Array.from({ length: b.length + 1 }, (_, at) => at)];
  for (let i = 1; i <= a.length; i += 1) {
    const [before, row] = [rows[i - 1], [i]];
    let least = i;
    for (let j = 1; j <= b.length; j += 1) {
      const swapped = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1];
      row[j] = Math.min(
        row[j - 1] + 1,
        before[j] + 1,
        before[j - 1] + Number(a[i - 1] !== b[j - 1]),
        swapped ? rows[i - 2][j - 2] + 1 : Infinity
      );
      least = Math.min(least, row[j]);
    }
    // Every row below can only add to the least of this one.
    if (least > max) return max + 1;
    rows.push(row);
  }
  return Math.min(rows[a.length][b.length], max + 1);
}

const VOWEL = /[aeiouy]/;
/** Letters that sound alike, in either order. Not s and t, which do so only
 *  before "ion": a sensor is no tensor. */
const SOUNDS_LIKE = new Set(["ck", "cq", "kq", "cs", "sz", "cz", "fp", "gj", "dt", "vw", "iy"]);
const KEY_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

function areNeighbors(a: string, b: string): boolean {
  return KEY_ROWS.some((row) => Math.abs(row.indexOf(a) - row.indexOf(b)) === 1 && row.includes(a) && row.includes(b));
}

function soundAlike(a: string, b: string): boolean {
  return a === b || SOUNDS_LIKE.has(a + b) || SOUNDS_LIKE.has(b + a);
}

/** Whether a slip or a guess at the spelling turns one into the other, where
 *  both begin with the same sound. "Games" and "gates" are one letter apart and
 *  two different words. */
function isSlip(typed: string, word: string): boolean {
  // In a short word only a letter that is hard to hear is left out: a bank is
  // not "blank", but "qbit" is a qubit.
  if (typed.length < 5 && word.length > typed.length)
    return /[aeiouych]/.test(word[[...word].findIndex((letter, at) => letter !== typed[at])]);
  // In a long word one wrong letter leaves no doubt.
  if (typed.length !== word.length || typed.length >= LONG_TOKEN_LENGTH) return true;
  const changed = [...typed].flatMap((letter, at) => (letter === word[at] ? [] : [at]));
  if (changed.length !== 1) return true;
  const [a, b] = [typed[changed[0]], word[changed[0]]];
  // Two consonants far apart make another word, as in "phonon" and "photon".
  return VOWEL.test(a) || VOWEL.test(b) || soundAlike(a, b) || areNeighbors(a, b);
}

/** What a word of the site looks like to `correctWord` (see ./lexicon.ts). */
type KnownWord = { raw: string; normal: string; sounds: string[]; names: number };

/**
 * The word a misspelt one was meant to be, sure enough to answer with it at
 * once, or `null`. Call it only for a word that stands nowhere on the site: a
 * word that does is never replaced.
 *
 * The last word may still be half typed, so it is also held against the start
 * of longer words, more strictly.
 */
export function correctWord(typed: string, words: KnownWord[], last: boolean): string | null {
  if (typed.length > LONGEST_WORD) return null;
  // Also as typed: "clamis" loses its last letter to the rule for plurals.
  const [normal, ...others] = soundsOf(typed.replaceAll("'", ""), normalWord(typed));
  if (normal.length < MIN_CORRECTABLE_LENGTH) return null;
  const max = maxDistanceFor(normal);
  let best: KnownWord | null = null;
  let bestDistance = max + 1;
  for (const word of words) {
    if (word.names === 0 || word.normal.length < MIN_CORRECTABLE_LENGTH || !/^\p{L}/u.test(word.normal)) continue;
    const [sound] = word.sounds;
    // "Simetry" is one letter from "symmetry" to the ear, and two on paper.
    const sounds = normal.length >= MIN_DOUBLED_LENGTH ? word.sounds.flatMap((b) => [b, b.replace(/(.)\1/g, "$1")]) : word.sounds;
    let distance = max + 1;
    for (const a of [normal, ...others]) {
      for (const b of sounds) {
        // The first letter rules most words out, at next to no cost.
        if (!soundAlike(a[0], b[0])) continue;
        const apart = boundedEditDistance(a, b, max);
        if (apart < distance && isSlip(a, b)) distance = apart;
      }
    }
    if (last && distance > max && soundAlike(normal[0], sound[0]) && normal.length >= HALF_TYPED_LENGTH && sound.length > normal.length) {
      const start = sound.slice(0, normal.length);
      // Behind every whole word, and one slip at most.
      if (boundedEditDistance(normal, start, 1) <= 1 && isSlip(normal, start)) distance = max + 0.5;
    }
    if (distance > max + 0.5) continue;
    if (
      distance < bestDistance ||
      (distance === bestDistance && best !== null && (word.names - best.names || (word.raw < best.raw ? 1 : -1)) > 0)
    ) {
      best = word;
      bestDistance = distance;
    }
  }
  return best?.raw ?? null;
}

/** Whether a word whose root is on the site is a misspelling of `word`
 *  ("entanglment", "hamiltonion") and not a form of its own ("entangled"). */
export function isMisspelling(typed: string, word: string): boolean {
  return typed.at(-1) === word.at(-1) && boundedEditDistance(typed, word, 1) === 1;
}

/**
 * A corrected spelling of `tokens` that the index can actually answer, or
 * `null`.
 *
 * Only the tokens that failed on their own are corrected — a query like
 * "bell entanglment" keeps "bell" exactly as typed and fixes the one word that
 * is wrong, because rewriting a word the reader got right is how a "did you
 * mean" turns into a search that answers a question nobody asked.
 *
 * The result is then run back through the strict matcher before it is offered.
 * That last check is the point of the whole function: a suggestion that leads
 * to a second zero-result screen is worse than no suggestion, because the
 * reader spent a click to arrive at the same dead end. Callers may render what
 * comes back without re-verifying it.
 *
 * Call only when the strict pass returned nothing.
 */
export function suggestCorrection(tokens: string[], entries: SearchableEntry[]): string | null {
  const answers = (asked: string[]) => entries.some((candidate) => matchesAllTokens(candidate, asked));
  // Which tokens are individually unanswerable. A query can return zero
  // because two good words never co-occur ("grover hamiltonian"), and that is
  // not a spelling problem: there is nothing to correct, so we say nothing.
  const { words } = lexiconOf(entries);
  let unknown = 0;
  const corrected = tokens.map((token) => {
    if (answers([token])) return token;
    unknown += 1;
    return unknown > MAX_CORRECTED_WORDS ? null : correctWord(token, words, false);
  });
  const isSure = corrected.every((token) => token !== null) && corrected.join(" ") !== tokens.join(" ");
  return isSure && answers(corrected) ? corrected.join(" ") : null;
}
