import type { SearchableEntry } from "./match";
import { contentOf, isLongerForm, nameWords, normalWord, rootOf, wordsOf } from "./words";

/**
 * The words of the index and where each one stands, built once when the index
 * arrives. A keystroke then compares what was typed with some nine thousand
 * words, not with half a megabyte of text.
 */

/** How much a word counts by where it stands. A page is about what its title
 *  says, mentions what its description says, and only touches on the rest. The
 *  gaps are what keeps a body match below a title match. */
export const FIELD_STRENGTH = { title: 1, description: 0.55, keyword: 0.35, alias: 0.3 };
type Field = keyof typeof FIELD_STRENGTH;

/** How much it counts by how closely it is the word that was typed. */
export const SAME_WORD = 1;
export const WORD_START = 0.8;
const SAME_ROOT = 0.75;
/** A finished word that the site knows is hardly the start of another: "read" in
 *  "read an abstract" does not ask for "readout". */
const START_OF_ANOTHER = 0.4;

/** A phrase from `SearchEntry.alsoKnownAs` that was typed whole. */
export const ALIAS_STRENGTH = 0.95;

/** A one-letter word is a word ("X gate"), not the start of every word in x,
 *  except where it may be all that is typed so far. */
const MIN_WORD_START = 2;

type Word = {
  /** As written, folded, without its apostrophe. */
  raw: string;
  normal: string;
  root: string;
  /** As it sounds, in both forms above: "sfere" is not far from "sphere". */
  sounds: string[];
  /** The entries that hold it, and its strength in each. */
  entries: number[];
  strengths: number[];
  /** How often it stands in a title or an alias. A misspelt word is read as
   *  one that names something. */
  names: number;
};

export type NormalForm = {
  /** The title in normal words, spaced and with a space at each end, so that
   *  `includes(" bell state ")` asks for whole words in that order. */
  title: string;
  /** The words of the title that carry meaning, without a part in brackets:
   *  "Dirac Notation (Bra-Ket)" is called Dirac notation. */
  titleContent: string[];
  /** The description, likewise without its function words, so that a page that
   *  says "measure a qubit" is found to say "measure qubit". */
  description: string;
  aliases: string[][];
};

export type Lexicon = {
  words: Word[];
  byNormal: Map<string, Word[]>;
  forms: NormalForm[];
  /** For each entry, whether it has aliases at all. */
  aliased: number[];
};

const spaced = (words: string[]) => ` ${words.join(" ")} `;

/** The spellings by which a misspelt word is compared. The c of "ck" is not
 *  heard, so "planks" is as near to "Planck's" as it can be. */
export function soundsOf(raw: string, normal: string): string[] {
  return [...new Set([normal, raw])].map((word) => word.replaceAll("ph", "f").replaceAll("ck", "k"));
}

function build(index: SearchableEntry[]): Lexicon {
  const byRaw = new Map<string, Word>();
  const forms: NormalForm[] = [];
  const aliased: number[] = [];

  const read = (text: string, entry: number, field: Field, names = true): string[] =>
    wordsOf(text).map((written) => {
      const raw = written.replaceAll("'", "");
      let word = byRaw.get(raw);
      if (!word) {
        const normal = normalWord(raw);
        word = { raw, normal, root: rootOf(normal), sounds: soundsOf(raw, normal), entries: [], strengths: [], names: 0 };
        byRaw.set(raw, word);
      }
      const strength = FIELD_STRENGTH[field];
      const last = word.entries.length - 1;
      if (word.entries[last] !== entry) {
        word.entries.push(entry);
        word.strengths.push(strength);
      } else if (word.strengths[last] < strength) {
        word.strengths[last] = strength;
      }
      if (names && (field === "title" || field === "alias")) word.names += 1;
      return word.normal;
    });

  index.forEach((candidate, entry) => {
    const title = read(candidate.foldedTitle, entry, "title");
    // Initials are no word that another is a misspelling of.
    if (candidate.foldedAcronym) read(candidate.foldedAcronym, entry, "title", false);
    const description = read(candidate.foldedDescription, entry, "description");
    read(candidate.foldedKeywords, entry, "keyword");
    const aliases = candidate.foldedAliases.map((alias) => {
      read(alias, entry, "alias");
      return nameWords(wordsOf(alias)).map(normalWord);
    });
    if (aliases.length > 0) aliased.push(entry);
    forms.push({
      title: spaced(title),
      titleContent: contentOf(wordsOf(candidate.foldedTitle.replace(/ \([^)]*\)/g, ""))).map(normalWord),
      description: spaced(contentOf(description)),
      aliases,
    });
  });

  const words = [...byRaw.values()];
  const byNormal = new Map<string, Word[]>();
  for (const word of words) {
    const same = byNormal.get(word.normal);
    if (same) same.push(word);
    else byNormal.set(word.normal, [word]);
  }
  return { words, byNormal, forms, aliased };
}

const built = new WeakMap<SearchableEntry[], Lexicon>();

export function lexiconOf(index: SearchableEntry[]): Lexicon {
  let lexicon = built.get(index);
  if (!lexicon) {
    lexicon = build(index);
    built.set(index, lexicon);
  }
  return lexicon;
}

export type Hits = {
  /** For each entry, how strongly it holds the word; 0 for not at all. */
  strengths: Float32Array;
  /** How many entries hold the word itself, or its root when none does. */
  count: number;
  /** How close the closest word of the site is: `SAME_WORD`, `WORD_START` or less
   *  for one that only shares its root. */
  closest: number;
};

export const countOf = (strengths: Float32Array) => strengths.filter((strength) => strength > 0).length;

/** Where a typed word stands: as itself, as the start of a longer word, or as
 *  another form of the same root. `null` when it stands nowhere. */
export function hitsOf(lexicon: Lexicon, typed: string, last = false): Hits | null {
  const raw = typed.replaceAll("'", "");
  const normal = normalWord(raw);
  const root = rootOf(normal);
  const strengths = new Float32Array(lexicon.forms.length);
  const starts = new Float32Array(lexicon.forms.length);
  let closest = 0;
  for (const word of lexicon.words) {
    // No form of a word changes its first letter.
    if (word.raw[0] !== raw[0]) continue;
    const isForm = normal.length > 3 && (word.root === root || isLongerForm(word.raw, normal));
    // As typed: "bars" does not begin "barrier", though "bar" does.
    const isStart = (last || raw.length >= MIN_WORD_START) && word.raw.startsWith(raw) && (last || !isForm);
    const closeness =
      word.normal === normal || word.raw === raw ? SAME_WORD : isStart ? WORD_START : isForm ? SAME_ROOT : 0;
    if (closeness === 0) continue;
    // The start of a longer form is spelt right, though it stands nowhere: "lock".
    closest = Math.max(closest, closeness === SAME_ROOT && word.raw.startsWith(raw) ? WORD_START : closeness);
    const held = closeness === WORD_START ? starts : strengths;
    word.entries.forEach((entry, at) => {
      held[entry] = Math.max(held[entry], word.strengths[at] * closeness);
    });
  }
  if (closest === 0) return null;
  const count = countOf(strengths);
  const scale = !last && closest === SAME_WORD ? START_OF_ANOTHER / WORD_START : 1;
  starts.forEach((strength, entry) => {
    strengths[entry] = Math.max(strengths[entry], strength * scale);
  });
  return { strengths, count: count || countOf(strengths), closest };
}
