import { lexiconOf } from "./lexicon";
import type { SearchEntry } from "./types";

/**
 * Pure query-matching logic for the search overlay, kept out of the React
 * component so it can be unit-tested directly (`__tests__/match.test.ts`) and
 * so the overlay's render path stays cheap. Only type imports from siblings —
 * this module must never pull the glossary corpus into the client bundle
 * (see `src/lib/design/__tests__/clientBoundary.test.ts`).
 */

/**
 * Notation the corpus writes in Unicode but nobody can type: the angle
 * brackets of Dirac notation (U+27E8/U+27E9, plus the CJK and legacy
 * lookalikes KaTeX and hand-authored prose both produce), the true minus
 * sign U+2212, and the typographic dashes. 118 of the 1,073 index entries
 * carry a ket in their title or description — "The Density Matrix of |1⟩",
 * "A 50/50 Mixture of |+⟩ and |−⟩" — and a reader who types `|0>` or `|-⟩`
 * on an ordinary keyboard got the zero-result screen for a query the index
 * could answer 118 times over. Folding both sides onto the ASCII form makes
 * the two spellings the same string, so either one finds it.
 *
 * The dashes are the same failure one keyboard row over, and it was live: two
 * glossary titles were spelled with an en dash ("Eastin–Knill Theorem") while
 * every lesson, problem and other definition in the corpus writes the same
 * names with a hyphen, so `eastin-knill` and `gottesman-knill` reached the
 * entries that merely *mention* the theorem and never the entry for the
 * theorem itself. Both titles are hyphens now; this table is the general fix,
 * so no future en dash in a title, a lesson name or a problem title can put a
 * thing out of reach of the way people spell it.
 */
// Written as escapes, since six of these look alike in every editor font. In
// order: the mathematical left angle bracket, which KaTeX and the corpus write,
// the legacy one and the CJK one; the same three on the right; the true minus
// sign. (NFD, which runs first below, already makes the legacy pair the CJK pair.
// Both are listed so this table stays correct if the fold order changes.)
const ANGLE_AND_MINUS: Record<string, string> = {
  "\u27E8": "<",
  "\u2329": "<",
  "\u3008": "<",
  "\u27E9": ">",
  "\u232A": ">",
  "\u3009": ">",
  "\u2212": "-",
};

/** U+2010 hyphen through U+2015 horizontal bar: every dash in the Unicode
 *  punctuation block. Built from escapes rather than written as glyphs
 *  because all six are indistinguishable from an ASCII hyphen at editor
 *  sizes, and a table of lookalikes is a table nobody can proofread. */
const TYPOGRAPHIC_DASHES = Array.from({ length: 6 }, (_, index) =>
  String.fromCharCode(0x2010 + index)
);

/** The corpus writes C₁ and K₀; a reader types C1 and K0. */
const SUBSCRIPT_DIGITS = Object.fromEntries(
  Array.from({ length: 10 }, (_, digit) => [String.fromCharCode(0x2080 + digit), String(digit)])
);

/** Pages set curly quotes and primes; a keyboard types straight ones. */
const CURLY_QUOTES: Record<string, string> = {
  "\u2018": "'",
  "\u2019": "'",
  "\u2032": "'",
  "\u201C": '"',
  "\u201D": '"',
};

const TYPEABLE_NOTATION: Record<string, string> = {
  ...ANGLE_AND_MINUS,
  ...Object.fromEntries(TYPOGRAPHIC_DASHES.map((dash) => [dash, "-"])),
  ...SUBSCRIPT_DIGITS,
  ...CURLY_QUOTES,
};
// None of the keys means anything inside a character class.
const TYPEABLE_NOTATION_PATTERN = new RegExp(`[${Object.keys(TYPEABLE_NOTATION).join("")}]`, "gu");

/**
 * Folds a string for matching: strips diacritics (NFD-decompose, drop the
 * combining marks), lowercases, and maps the untypeable notation above onto
 * its ASCII spelling. "Schrödinger" → "schrodinger", so a query typed on a
 * keyboard with no ö still finds it — for a physics glossary full of ö/é
 * this is the difference between search working and not — and "|0⟩" → "|0>",
 * so is a query typed on a keyboard with no ⟩.
 */
export function foldForSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(TYPEABLE_NOTATION_PATTERN, (character) => TYPEABLE_NOTATION[character])
    // Z_0, as it is typed for Z₀.
    .replace(/(\p{L})_(?=\d)/gu, "$1");
}

/**
 * Words skipped when reducing a title to its initialism below. People form an
 * acronym from the words that carry meaning — "Quantum Error Correction &
 * Fault Tolerance" is QECFT, never QECAFT — and keeping the joiners in also
 * manufactures false positives: without this list "Measurement and
 * Probability" reduces to "map", and the query "map" would return a lesson
 * that has nothing to do with the concept map.
 */
const ACRONYM_SKIP_WORDS = new Set("a an and as at by for from in into of on or the to via vs with".split(" "));

/**
 * The initialism of an already-folded title, or `""` for a title too short to
 * have one. "quantum error correction" → "qec", "quantum fourier transform" →
 * "qft", "quantum phase estimation" → "qpe".
 *
 * This exists because the index spells acronyms out. Every one of those three
 * concepts is in the corpus under its full name and nowhere under its
 * initials, so "QEC" — which is what a reader who just met the term in a
 * lesson actually types — returned nothing at all, and "QFT" returned two
 * entries that merely happen to mention the letters, with the Quantum Fourier
 * Transform entry itself ranked below them on a description-only hit.
 *
 * Single-word titles are excluded (`words.length < 2`): a one-letter
 * "acronym" is noise, not a name.
 */
export function acronymOf(foldedTitle: string): string {
  const words = foldedTitle
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length > 0 && !ACRONYM_SKIP_WORDS.has(word));
  if (words.length < 2) return "";
  return words.map((word) => word[0]).join("");
}

/** Below this a token is too short to be anyone's acronym. Defensive rather
 *  than load-bearing: every letter of an initialism is by construction a
 *  letter of the title, so a one-character token always matched the folded
 *  text anyway — this just keeps the rule stated where the length thresholds
 *  live, in case the initialism is ever derived from something other than the
 *  title. */
const MIN_ACRONYM_TOKEN = 2;
/** Prefix matching ("qec" → "qecft", the Quantum Error Correction & Fault
 *  Tolerance course) is only allowed from this length up, and the noise it
 *  admits is bounded: over the real 1,073-entry index the busiest 3-letter
 *  initialism prefix covers six entries. */
const MIN_ACRONYM_PREFIX_TOKEN = 3;

/** Whether one query token names an entry's initialism, exactly or as the
 *  leading run of it. */
function matchesAcronym(acronym: string, token: string): boolean {
  if (acronym.length === 0 || token.length < MIN_ACRONYM_TOKEN) return false;
  if (acronym === token) return true;
  return token.length >= MIN_ACRONYM_PREFIX_TOKEN && acronym.startsWith(token);
}

/**
 * A search-index entry with its folded match fields precomputed once — at
 * index load, not per keystroke. The original entry rides along untouched for
 * display; folding is for matching only.
 */
export type SearchableEntry = {
  entry: SearchEntry;
  /** Folded title, matched on its own for ranking (title hits beat description hits). */
  foldedTitle: string;
  /** Folded `title + " " + description` — the haystack every query token must appear in. */
  foldedText: string;
  /** The title's initialism (`acronymOf`), or `""` when it has none. Matched
   *  as a third, title-level channel so "QEC" reaches Quantum Error
   *  Correction, which spells itself out everywhere and nowhere abbreviates. */
  foldedAcronym: string;
  /**
   * Folded `entry.keywords` — the bounded set of terms a lesson's *body*
   * teaches (`lib/search/lessonKeywords.ts`), or `""` for every entry kind
   * that has none.
   *
   * Kept as a field of its own rather than concatenated into `foldedText`
   * precisely so `matchScore` can tell the two apart. Title and description
   * are what an entry says it is; keywords are what it happens to contain,
   * and the whole point of adding a matchable surface this much larger is
   * that it must never outrank the small one — see `SCORE_KEYWORD_ONLY`.
   */
  foldedKeywords: string;
  /** Folded `description` alone, and the folded `alsoKnownAs` phrases. Read by
   *  ./lexicon.ts, which weighs a word by the field it stands in. */
  foldedDescription: string;
  foldedAliases: string[];
};

export function prepareSearchEntries(entries: SearchEntry[]): SearchableEntry[] {
  const prepared = entries.map((entry): SearchableEntry => {
    const foldedTitle = foldForSearch(entry.title);
    const foldedDescription = foldForSearch(entry.description);
    return {
      entry,
      foldedTitle,
      foldedText: `${foldedTitle} ${foldedDescription}`,
      foldedAcronym: acronymOf(foldedTitle),
      // Already lowercase ASCII by construction (the generator folds while it
      // extracts), but folded again rather than trusted: an index file
      // generated before this field existed, or by an older generator, must
      // not be able to make matching depend on which build wrote it.
      foldedKeywords: entry.keywords ? foldForSearch(entry.keywords) : "",
      foldedDescription,
      foldedAliases: (entry.alsoKnownAs ?? []).map(foldForSearch),
    };
  });
  // Built now, while the index loads, so that the first keystroke is as quick
  // as the rest.
  lexiconOf(prepared);
  return prepared;
}

/**
 * Folds the query and splits it into whitespace-separated tokens. An empty or
 * all-whitespace query yields `[]`, which matches nothing.
 */
export function tokenizeQuery(query: string): string[] {
  return foldForSearch(query).split(/\s+/u).filter(Boolean);
}

/**
 * AND-semantics across tokens: every token must appear somewhere in the
 * entry's folded title-plus-description (`containsToken`, which is where the
 * definition of "appear" lives), or name that entry's initialism, or appear
 * among the terms its body teaches. Word order doesn't matter, so "state bell"
 * finds "Bell state" just as "bell state" does.
 *
 * The initialism is the second channel because the corpus writes concept
 * names out in full: "QEC" appears in no title and no description anywhere in
 * the 1,073-entry index, so before this it produced the zero-result screen
 * even though Quantum Error Correction is a glossary term, a course, and the
 * subject of a simulator.
 *
 * The keyword set is the third, and is the reason `power series`, `factorial`,
 * `half angle` and `theta/2` stopped returning nothing: all four are taught in
 * the corpus and none of them was in any title or description. It is checked
 * last because it is by far the largest of the three haystacks, and `includes`
 * short-circuits — a query that the title or description already answers never
 * touches it.
 */
export function matchesAllTokens(candidate: SearchableEntry, tokens: string[]): boolean {
  if (tokens.length === 0) return false;
  return tokens.every(
    (token) =>
      containsToken(candidate.foldedText, token) ||
      matchesAcronym(candidate.foldedAcronym, token) ||
      containsToken(candidate.foldedKeywords, token)
  );
}

/**
 * `matchScore` for a query that only the terms of a lesson's body answer:
 * below every match on a title or a description. The ranking keeps the same
 * order through `FIELD_STRENGTH` in ./lexicon.ts.
 */
export const SCORE_KEYWORD_ONLY = 4;

/** True when `character` is a letter or digit, i.e. would continue a word.
 *  Used instead of a `\b`-style regex so this stays free of lookbehind, which
 *  older Safari refuses to *compile* — a search box that throws on
 *  construction is worse than one that ranks imperfectly. */
function isWordCharacter(character: string | undefined): boolean {
  return character !== undefined && /[\p{L}\p{N}]/u.test(character);
}

/** Whether `needle` occurs in `haystack` at the start of a word. */
function containsWordStart(haystack: string, needle: string): boolean {
  let from = 0;
  for (;;) {
    const at = haystack.indexOf(needle, from);
    if (at === -1) return false;
    if (!isWordCharacter(haystack[at - 1])) return true;
    from = at + 1;
  }
}

/**
 * Whether a haystack contains one query token — the single predicate every
 * matching and scoring decision in this file asks, so that "does this entry
 * match?" and "how well?" can never disagree about what a match is.
 *
 * A token has to *begin* a word. It need not finish one: `gate` still finds
 * "Quantum Gates" and `state` still finds "Bell States", because a reader
 * types the singular of a term the corpus writes in the plural constantly.
 * What it refuses is a token buried inside a word, which is where the noise
 * came from: `bra` inside "cali-bra-tion" and "alge-bra", `ion` inside every
 * word in the corpus ending "-tion", `angle` inside "ent-angle-ment".
 *
 * Measured against the real committed index (counts move with the corpus;
 * the ratios are the point):
 *
 *   query    hits before → after   first result before → after
 *   bra      80 → 19               (unchanged; the noise was below it)
 *   ion      742 → 13              (unchanged)
 *   angle    129 → 27              Entanglement → Grover's Algorithm
 *   bit      310 → 58              (unchanged)
 *
 * `ion` is the one to read twice: it had been matching every word in the
 * corpus ending "-tion", so more than two thirds of the index answered it.
 * `bra` loses its entire Courses and Tracks groups (four rows, every one of
 * them an "algebra" or a "calibration") and two thirds of its Problems group.
 * No group's first result got worse for any query in the pinned or recovery
 * tables, and all 22 pins still hold.
 *
 * A token that does not start with a word character is matched literally: the
 * boundary question is meaningless for `|0>`, whose first character is a pipe,
 * and the ket queries are why substring matching is load-bearing here.
 *
 * Two neighbouring rules were measured and rejected, both against the pins in
 * `__tests__/recoveryQueries.test.ts`:
 *
 *  - *Whole word* rather than word-start breaks `bell state`, which has to
 *    reach the glossary's "Bell States" and cannot if "states" is not a match
 *    for "state".
 *  - Applying the rule *only to short tokens* (the four-character cut-off the
 *    review proposed) leaves `angle` returning 128 rows led by "Entanglement".
 *    Length is not what makes a fragment a fragment, and a length-dependent
 *    definition of "match" is a rule nobody can predict from the search box.
 */
export function containsToken(haystack: string, token: string): boolean {
  if (!isWordCharacter(token[0])) return haystack.includes(token);
  return containsWordStart(haystack, token);
}

/**
 * Used by the ranking (./rank.ts) to tell whether a query names an entry, a
 * score of 0 or 1; the finer order there comes from the weight of each word.
 *
 * How well an entry matches, lower being better: exact title, title prefix,
 * title substring, then description-only — the same hierarchy the overlay has
 * always sorted by, so a literal title hit is never buried under a pillar
 * that merely happens to come earlier in the curriculum and mentions the word
 * in passing.
 *
 * Multi-token extension: the whole (whitespace-normalized) query is first
 * tried against the title as a phrase, so "bell state" still scores an exact
 * 0 on the "Bell state" entry; failing that, the score is the *worst* token's
 * title band — 2 when every token appears in the title, 3 the moment any
 * token is found only in the description. For a single-token query this
 * reduces exactly to the original scoring. Score 3 retains its old meaning
 * ("the title alone doesn't cover the query"), which the overlay's glossary
 * re-rank relies on.
 *
 * Initialisms score in the title bands, not the description band, because
 * that is what they are — a name for the entry, not a word its prose happens
 * to contain. A query that *is* the whole initialism lands at 1 (alongside a
 * title prefix): "QFT" now puts Quantum Fourier Transform first instead of
 * behind "Phase Estimation Precision & Approximate QFT", which had the only
 * literal "QFT" in the corpus and was outranking the thing itself. A query
 * that is the leading run of a longer initialism lands at 2, so the Quantum
 * Error Correction & Fault Tolerance course follows the Quantum Error
 * Correction term for "QEC" rather than tying with it.
 *
 * Every band an entry could reach before it is preserved: the acronym checks
 * only ever run after the exact-title and title-prefix tests, and only ever
 * rescue a token the title does not literally contain.
 *
 * Band 4 (`SCORE_KEYWORD_ONLY`) extends the same idea one step down: the query
 * is only answerable at all because of a term the lesson's *body* teaches, so
 * it ranks below every entry whose own title or description covers it. The
 * band is reached by exactly the tokens `matchesAllTokens` had to fall through
 * to the keyword set for, which is why the loop below checks `foldedText`
 * rather than only the title once it has decided the title is insufficient.
 *
 * The phrase is tried in two spellings, spaced and closed up, because the
 * corpus and the textbooks a reader arrives from disagree about the space in
 * exactly the terms a beginner looks up first. `wavefunction` is written that
 * way 319 times in the lesson corpus and `wave function` twice, while Griffiths
 * and Shankar both write the two-word form, so a reader typing what their book
 * taught them got the glossary's own Wavefunction entry demoted to a
 * description-only hit under two lessons that merely contain both words. The
 * closed-up form is only ever tried for a multi-token query, and only ever
 * *raises* a score, so no entry can lose a band to it.
 *
 * Only call with a candidate that already passed `matchesAllTokens`; the
 * score of a non-match is meaningless (it still returns 3 or 4).
 */
export function matchScore(
  candidate: SearchableEntry,
  tokens: string[],
  phrase: string = tokens.join(" ")
): number {
  const title = candidate.foldedTitle;
  if (title === phrase) return 0;
  if (tokens.length > 1) {
    const closedUp = tokens.join("");
    if (title === closedUp) return 0;
    if (title.startsWith(closedUp)) return 1;
  }
  if (title.startsWith(phrase)) return 1;
  if (candidate.foldedAcronym !== "" && candidate.foldedAcronym === phrase) return 1;
  let worst = 2;
  for (const token of tokens) {
    if (containsToken(title, token) || matchesAcronym(candidate.foldedAcronym, token)) continue;
    // The title doesn't cover this token; the question is only whether the
    // description does. One token that only the keyword set answers pins the
    // whole entry to the bottom band, so there is nothing further to learn
    // from the remaining tokens once that happens.
    if (!containsToken(candidate.foldedText, token)) return SCORE_KEYWORD_ONLY;
    worst = 3;
  }
  return worst;
}
