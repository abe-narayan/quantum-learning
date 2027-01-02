import { MAX_CORRECTED_WORDS, correctWord, isMisspelling } from "./didYouMean";
import { ASKED_BY_NAME, TYPE_ORDER, compareGroups, leadBand } from "./groupRanking";
import { ALIAS_STRENGTH, FIELD_STRENGTH, SAME_WORD, WORD_START, countOf, hitsOf, lexiconOf, type Lexicon, type NormalForm } from "./lexicon";
import { containsToken, matchScore, tokenizeQuery, type SearchableEntry } from "./match";
import { stripQuestionStem } from "./questionQuery";
import type { SearchEntry, SearchEntryType } from "./types";
import { contentOf, isFunctionWord, normalWord, rootOf, wordsOf } from "./words";

/**
 * One query in, ordered groups out: the whole of what search decides, with none
 * of what it draws.
 *
 * Every typed word is weighed by how rare it is on the site, and a page by
 * where it holds each word: in its title, its description, or only its body
 * (./lexicon.ts). A page need not hold every word. "Quantum tunneling" has to
 * reach the lesson "Tunneling and the Finite Barrier", which never says
 * "quantum", and a word that stands nowhere must not empty the page for the
 * words that do. What it must hold is most of the weight, so that "quantum"
 * alone never passes for an answer to "quantum gravity".
 *
 * Tested against the real `public/search-index.json` in `__tests__`.
 */

export type RankedMatch = {
  entry: SearchEntry;
  /** A band of ./groupRanking.ts, lower being better. */
  score: number;
  /** What the rows of a group are sorted by, higher being better. */
  quality: number;
};

export type RankedGroup = {
  type: SearchEntryType;
  /** Every match of this kind, best first. The interface shows a slice. */
  matches: RankedMatch[];
  /** `matches[0].score`, read by `compareGroups`. */
  bestScore: number;
};

export type RankedResults = {
  groups: RankedGroup[];
  /**
   * The query actually answered, when it is not the one that was typed: a
   * misspelt word was replaced, or a question was reduced to its subject. The
   * interface says so, because a reader has to know which words did the work.
   */
  interpretedAs: string | null;
  /** Whether every word was matched, one was misspelt and replaced, or no page
   *  holds them all. */
  how: "exact" | "corrected" | "partial";
  /** For "partial": the typed words that none of the first results holds. */
  missing: string[];
};

/** Beyond this many words the rest is ignored: a pasted page is not a search,
 *  and each word costs a pass over the lexicon. */
export const MAX_QUERY_WORDS = 24;
/** And beyond this many letters the rest of a word. The longest on the site has
 *  31, and taking a word apart costs the cube of its length. */
const MAX_WORD_LENGTH = 40;

/** The weight of a typed word that stands nowhere. That of a word on some eight
 *  pages: it was meant to say something, and nothing is known about it. */
const UNKNOWN_WEIGHT = 5;
/** A word on more than this share of the pages says little about any of them,
 *  so a page may lack it. In practice "quantum" and "state". */
const COMMON_SHARE = 0.2;

/** The share of the weight a page has to hold, at least and beside the best. */
const MIN_COVERAGE = 0.45;
const NEAR_BEST = 0.65;

/**
 * Strength from which a word is part of a page's name. Several words that no
 * page has in its name, or side by side, only stand in the same text by chance:
 * "time travel" is not about the photons that travel for some time. Then
 * nothing is found. One word in the title of a problem does not count, since
 * that names an exercise and not a subject.
 */
const NAMES_IT = 0.7;
/** A page is also about the words when its description holds them all, in some
 *  form, and two of them are rarer than "time" and "energy". */
const SAYS_IT = 0.4;
const TELLING_WEIGHT = 3;

/** A page whose name is the query, one whose name starts with it, one that
 *  holds it as a phrase in its title or in its text. */
const BONUS_NAME = 0.5;
/** Another name that holds more of what was typed than a title can: "not gate"
 *  is X and not every gate. */
const BONUS_FULLER_NAME = 0.75;
const BONUS_ALIAS = 0.4;
const BONUS_ALIAS_WITHIN = 0.12;
const BONUS_NAME_START = 0.25;
const BONUS_TITLE_PHRASE = 0.15;
const BONUS_TEXT_PHRASE = 0.12;
/** A lesson whose description says what was asked, as "what it means to measure
 *  a qubit", answers a question better than a title that holds the words. */
const BONUS_LESSON_SAYS = 0.6;
/** For a title that says little else. */
const BONUS_PRECISION = 0.12;
/** Tie-breaks: the easier page, and the term the lessons lean on. */
const BONUS_PER_LEVEL = 0.03;
const HARDEST_LEVEL = 3;
const BONUS_LINKED = 0.08;

/** What is left of the quality of a page of the site that was not asked for. */
const ASIDE = 0.4;

/** Quality at which a page is named by the query, holds it in its title, and
 *  holds it in its description. */
const NAMED = 1.2;
const IN_TITLE = 0.8;
const IN_DESCRIPTION = 0.45;

/** Words that ask for a kind of page. "Bell test simulator" is no title. */
const KIND_WORDS = new Map<string, SearchEntryType>([
  ["simulator", "simulator"],
  ["demo", "simulator"],
  ["animation", "simulator"],
  ["interactive", "simulator"],
  ["viewer", "simulator"],
  ["lesson", "lesson"],
  ["tutorial", "lesson"],
  ["problem", "problem"],
  ["exercise", "problem"],
  ["question", "problem"],
  ["quiz", "problem"],
  ["practice", "problem"],
  ["homework", "problem"],
  ["course", "course"],
  ["glossary", "term"],
  ["definition", "term"],
  ["news", "current"],
]);
const KIND_STRENGTH = 0.6;
const KIND_WEIGHT = 1.5;

type Term = {
  typed: string;
  normal: string;
  /** For each page, how strongly it holds the word; all 0 for an unknown one. */
  strengths: Float32Array;
  weight: number;
  /** Whether a page has to hold it for the query to be fully answered. */
  required: boolean;
  /** The last word may still be half typed. */
  last: boolean;
  /** A few letters found only at the start of longer words, or by their root. */
  stub: boolean;
};

/** Notation: anything a word cannot hold. Matched as it is written. */
const NOTATION = /[^\p{L}\p{N}\-'&,.:;?!()"]/u;

/** Signs that stand between two things and name neither. */
const OPERATOR = /^[=+*/<>~]$/;

/** `|0>` is one of the names of the computational basis. An exercise that has it
 *  in its title only uses it. */
const NOTATION_ALIAS_STRENGTH = 0.65;

/** The pages that hold a token as it is written: "|0>", "d-wave". */
function writtenHits(index: SearchableEntry[], token: string) {
  return Float32Array.from(index, ({ entry, foldedAliases, foldedTitle, foldedText, foldedKeywords }) => {
    if (foldedAliases.some((alias) => alias.split(" ").includes(token))) return NOTATION_ALIAS_STRENGTH;
    if (entry.type !== "problem" && containsToken(foldedTitle, token)) return FIELD_STRENGTH.title;
    if (containsToken(foldedText, token)) return FIELD_STRENGTH.description;
    return containsToken(foldedKeywords, token) ? FIELD_STRENGTH.keyword : 0;
  });
}

/** The pages that hold normal words side by side. */
function phraseHits(lexicon: Lexicon, words: string[]) {
  const phrase = ` ${words.join(" ")} `;
  return Float32Array.from(lexicon.forms, ({ title, description, aliases }) => {
    if (title.includes(phrase)) return FIELD_STRENGTH.title;
    if (aliases.some((alias) => ` ${alias.join(" ")} ` === phrase)) return ALIAS_STRENGTH;
    return description.includes(phrase) ? FIELD_STRENGTH.description : 0;
  });
}

const larger = (a: Float32Array, b: Float32Array) => a.map((strength, at) => Math.max(strength, b[at]));

function weightOf(count: number, pages: number): number {
  return Math.log(pages / count) + 0.3;
}

/** Two words typed as one: "wavepacket". Only a name of the site is worth taking
 *  a word apart for, and one that the site also writes in one only into two that
 *  mean something ("bra-ket", not "a long"). */
function splitWord(lexicon: Lexicon, word: string, isKnown: boolean) {
  for (let at = 1; at < word.length; at += 1) {
    const words = [word.slice(0, at), word.slice(at)].map(normalWord);
    if (!words.every((part) => lexicon.byNormal.has(part))) continue;
    if (isKnown && words.some((part) => part.length < 3 || isFunctionWord(part))) continue;
    const strengths = phraseHits(lexicon, words);
    if (strengths.includes(FIELD_STRENGTH.title)) return { words, strengths };
  }
  return null;
}

/** The query as terms, the words replaced on the way, and the kind of page that
 *  a word asked for, if any did. `name` is a word never to be replaced. */
function read(index: SearchableEntry[], lexicon: Lexicon, tokens: string[], isOpen: boolean, name?: string) {
  const pages = index.length;
  const corrections = new Map<string, string>();
  const terms: Term[] = [];

  const add = (typed: string, normal: string, strengths: Float32Array, last: boolean, count = countOf(strengths), stub = false) => {
    // Said twice, a word weighs no more.
    if (terms.some((term) => term.normal === normal)) return;
    // An unknown letter is part of a formula: the E of "E = hbar omega".
    const weight = count > 0 ? weightOf(count, pages) : normal.length > 1 ? UNKNOWN_WEIGHT : 1;
    terms.push({ typed, normal, strengths, weight, required: count <= pages * COMMON_SHARE, last, stub });
  };

  // Notation first; what is left falls into words, "bra-ket" into two.
  const words: { typed: string; last: boolean }[] = [];
  tokens.forEach((token, position) => {
    if (OPERATOR.test(token)) return;
    const last = isOpen && position === tokens.length - 1;
    const parts = wordsOf(token);
    const isPair = /^\p{L}[\p{L}\p{N}]+\/\p{L}[\p{L}\p{N}]+$/u.test(token); // "T1/T2"
    // A single letter means nothing without what it is tied to: "d-wave", "a†a".
    // Where a page is called "X gate", "x-gate" is two words after all.
    const isTied = /(^|-)\p{L}-|-\p{L}$/u.test(token);
    if (isTied || (NOTATION.test(token) && !isPair)) {
      const strengths = writtenHits(index, token);
      const isWhole = isTied
        ? phraseHits(lexicon, parts.map(normalWord)).every((strength, at) => strength < NAMES_IT || strengths[at] > 0)
        : countOf(strengths) > 0 || /^\p{L}([^\p{L}]+\p{L})+$/u.test(token);
      if (isWhole) return add(token, isTied ? parts.join(" ") : token, strengths, last);
    }
    for (const word of parts) words.push({ typed: word, last });
  });

  let unknown = 0;
  for (let at = 0; at < words.length; at += 1) {
    const { typed, last } = words[at];
    const normal = normalWord(typed);
    const next = words[at + 1];

    // "eigen values" where the site writes "eigenvalues".
    if (next && typed.length > 1) {
      const joined = normalWord(typed + next.typed);
      if (lexicon.byNormal.has(joined)) {
        const together = hitsOf(lexicon, joined)!;
        const first = hitsOf(lexicon, typed)?.strengths;
        const second = hitsOf(lexicon, next.typed)?.strengths;
        const strengths = together.strengths.map((strength, entry) =>
          Math.max(strength, 0.8 * Math.min(first?.[entry] ?? 0, second?.[entry] ?? 0))
        );
        add(`${typed} ${next.typed}`, joined, strengths, next.last, together.count);
        at += 1;
        continue;
      }
    }

    const hits = hitsOf(lexicon, typed, last);
    // Each word that stands nowhere costs a pass over the vocabulary.
    if (!hits) unknown += 1;
    const corrected =
      typed === name || (hits && hits.closest >= WORD_START) || unknown > MAX_CORRECTED_WORDS
        ? null
        : correctWord(typed, lexicon.words, last);
    // "Braket" stands on one page, and is also how "bra-ket" is typed.
    const inName = hits?.strengths.some((strength) => strength >= NAMES_IT);
    const split = inName ? null : splitWord(lexicon, normal, hits !== null);
    if (hits && !(corrected && isMisspelling(normal, normalWord(corrected)))) {
      const strengths = split ? larger(hits.strengths, split.strengths) : hits.strengths;
      add(typed, normal, strengths, last, split ? countOf(strengths) : hits.count, hits.closest < SAME_WORD && normal.length <= 4);
      continue;
    }
    if (split) {
      add(typed, split.words.join(" "), split.strengths, last);
      continue;
    }
    if (corrected) corrections.set(typed, corrected);
    const found = corrected ? hitsOf(lexicon, corrected) : null;
    add(typed, normalWord(corrected ?? typed), found?.strengths ?? new Float32Array(pages), last, found?.count);
  }

  // Which words ask for a kind of page, once others say what about.
  let asked: SearchEntryType | undefined;
  const subject = terms.some((term) => !KIND_WORDS.has(term.normal) && term.required);
  for (const term of terms) {
    const kind = KIND_WORDS.get(term.normal);
    if (!subject || !kind) continue;
    asked = kind;
    term.strengths = term.strengths.map((strength, at) =>
      index[at].entry.type === kind ? Math.max(strength, KIND_STRENGTH) : strength
    );
    term.weight = Math.min(term.weight, KIND_WEIGHT);
    term.required = false;
  }
  if (!terms.some((term) => term.required)) for (const term of terms) term.required = true;
  return { terms, corrections, kind: asked };
}

/** Whether an alias word was typed, whole, in another form, or half when it is
 *  the last: "pass" is not yet a password, and "copy" no copyright. */
function wasTyped({ typed, normal, last }: Term, word: string, mayBeHalf = true): boolean {
  // Both, since "hbar omega" may have been read as one word.
  if (` ${typed} ${normal} `.includes(` ${word} `)) return true;
  if (last && mayBeHalf && normal.length > 2 && normal.length > word.length * 0.6 && word.startsWith(normal)) return true;
  // A root has three letters or more, and is slow to find.
  return normal.length > 3 && word.startsWith(normal.slice(0, 3)) && rootOf(normal) === rootOf(word);
}

/** What it is worth that an alias was typed, and whether nothing else was. */
type AliasHit = { whole: boolean; bonus: number };

/** An alias counts once every word of it was typed, and then like a title. A
 *  function word such as the "not" of "not gate" is looked for in all that was
 *  typed, and makes the alias say more than the other words do. */
function applyAliases(lexicon: Lexicon, terms: Term[], asked: string[]) {
  const best = new Map<number, AliasHit>();
  const roots = new Set(asked.map(rootOf));
  for (const entry of lexicon.aliased) {
    for (const alias of lexicon.forms[entry].aliases) {
      const mayBeHalf = alias.length > 1 || terms.length === 1;
      const covering = alias.map((word) => terms.filter((term) => wasTyped(term, word, mayBeHalf)));
      const lacking = alias.filter((_, at) => covering[at].length === 0);
      if (!lacking.every((word) => isFunctionWord(word) && roots.has(rootOf(word)))) continue;
      const held = new Set(covering.flat());
      // Every page is about something quantum: "quantum gravity" does not ask
      // what "quantum" means.
      if (held.size === 0 || (terms.length > 1 && [...held].every((term) => term.normal === "quantum"))) continue;
      const whole = terms.every((term) => term.normal === "quantum" || held.has(term));
      const [alone, within] = lacking.length > 0 ? [BONUS_FULLER_NAME, BONUS_ALIAS] : [BONUS_ALIAS, BONUS_ALIAS_WITHIN];
      const bonus = whole ? alone : alias.length > 1 ? within : 0;
      if (bonus >= (best.get(entry)?.bonus ?? 0)) best.set(entry, { whole, bonus });
      for (const { strengths } of held) strengths[entry] = Math.max(strengths[entry], ALIAS_STRENGTH);
    }
  }
  return best;
}

/** The words that name a page. Every page here is about something quantum, so
 *  "teleportation" names "Quantum Teleportation". */
function nameOf(content: string[]): string {
  const telling = content.filter((word) => word !== "quantum");
  return (telling.length > 0 ? telling : content).join(" ");
}

/** What a page earns for holding the query as a name or a phrase, on top of
 *  the words in it. */
function phraseBonus(
  candidate: SearchableEntry,
  form: NormalForm,
  terms: Term[],
  /** All that was typed, in normal words, and the words that carry meaning. */
  phrases: { asked: string; content: string[] },
  alias: AliasHit | undefined
): number {
  const name = nameOf(terms.map((term) => term.normal));
  const title = nameOf(form.titleContent);
  const isNamed = title === name || form.title === ` ${phrases.asked} `;
  const isAlias = alias?.whole || form.aliases.some((other) => nameOf(other) === name);
  if (isNamed || isAlias) return Math.max(isNamed ? BONUS_NAME : BONUS_ALIAS, alias?.whole ? alias.bonus : 0);
  if (title.startsWith(`${name} `) || matchScore(candidate, phrases.content) <= 1) return BONUS_NAME_START;
  if (terms.length < 2) return 0;
  const phrase = terms.map((term) => term.normal).join(" ");
  if (form.title.includes(` ${phrase} `)) return BONUS_TITLE_PHRASE;
  // The keywords hold "planck-constant", asked for as "Planck's constant" too.
  const compounds = [phrases.content.join("-"), phrases.content.join("/"), phrase.replaceAll(" ", "-")];
  return form.description.includes(` ${phrase} `) ||
    compounds.some((compound) => candidate.foldedKeywords.includes(compound))
    ? BONUS_TEXT_PHRASE
    : 0;
}

function bandOf(quality: number): number {
  if (quality >= NAMED) return 1;
  if (quality >= IN_TITLE) return 2;
  return quality >= IN_DESCRIPTION ? 3 : 4;
}

/** Bands are wide. Inside one, a kind this much better goes before the usual
 *  order of kinds. */
const CLEARLY_BETTER = 0.1;
/** The kind that was asked for goes first unless it is this much worse, as the
 *  exercises are for "measurement problem". */
const NEARLY_AS_GOOD = 0.3;

function orderGroups(built: RankedGroup[], asked: SearchEntryType | undefined): RankedGroup[] {
  const rest = [...built].sort(compareGroups);
  const top = Math.max(...rest.map((group) => group.matches[0].quality));
  const wanted = rest.findIndex(
    (group) => group.type === asked && rest[0].bestScore !== ASKED_BY_NAME && group.matches[0].quality > top - NEARLY_AS_GOOD
  );
  const ordered = wanted > 0 ? rest.splice(wanted, 1) : [];
  while (rest.length > 0) {
    const [head] = rest;
    const peers = rest.filter(
      (group) =>
        group === head ||
        (head.bestScore !== ASKED_BY_NAME && group.type !== "current" && leadBand(group.bestScore) === leadBand(head.bestScore))
    );
    const best = Math.max(...peers.map((group) => group.matches[0].quality));
    const next = peers.find((group) => group.matches[0].quality >= best - CLEARLY_BETTER)!;
    ordered.push(...rest.splice(rest.indexOf(next), 1));
  }
  return ordered;
}

/** How many of the first results a reader takes in: two rows of three kinds. */
const FIRST_GROUPS = 3;
const FIRST_ROWS = 2;

/** Whether the word may be the name of a person: no title or description that
 *  holds it writes it small. A problem's holds its tags, which are all small. */
function isName(index: SearchableEntry[], { typed, strengths }: Term): boolean {
  return index.every(({ entry }, at) => {
    if (strengths[at] === 0 || entry.type === "problem") return true;
    const words = `${entry.title} ${entry.description}`.normalize("NFD").replace(/\p{M}/gu, "").split(/\P{L}+/u);
    return !words.some((word) => word.startsWith(typed));
  });
}

/**
 * Where to turn when no page is about all the words together: to the pages that
 * some of the words name in full. "Who invented quantum mechanics" may lead to
 * quantum mechanics, and "which type of qubit is best" to qubits. A page of the
 * site has to have been asked for by one of its other names, since "Changes" is
 * no answer to "climate change".
 *
 * "Quantum" and "state" name nothing here.
 */
function namedByPart(index: SearchableEntry[], lexicon: Lexicon, terms: Term[], aliases: Map<number, AliasHit>) {
  const known = terms.filter((term) => countOf(term.strengths) > 0).flatMap((term) => term.normal.split(" "));
  const roots = new Set(["quantum", ...known].map(rootOf));
  return index.flatMap(({ entry }, at) => {
    if (aliases.has(at)) return [at];
    if (entry.type === "problem" || entry.type === "page") return [];
    const { titleContent } = lexicon.forms[at];
    return !/^(quantum|state)$/.test(nameOf(titleContent)) && titleContent.every((word) => roots.has(rootOf(word))) ? [at] : [];
  });
}

export function rankResults(index: SearchableEntry[], query: string): RankedResults {
  const none: RankedResults = { groups: [], interpretedAs: null, how: "exact", missing: [] };
  const lexicon = lexiconOf(index);
  const typed = tokenizeQuery(query.replace(/\b(log|sign) (in|up)\b/gi, "$1$2"))
    .slice(0, MAX_QUERY_WORDS)
    .map((token) => token.slice(0, MAX_WORD_LENGTH));
  const question = stripQuestionStem(typed);
  const content = question ?? contentOf(typed);
  if (index.length === 0 || content.length === 0) return none;

  const isOpen = /[\p{L}\p{N}]$/u.test(query) && content.at(-1) === typed.at(-1);
  // "Hall effect" and "halo effect" are names, one letter from "hill" and "half".
  const name = typed.find((word, at) => word.length < 5 && /^effects?\b/.test(typed[at + 1] ?? ""));
  const { terms, corrections, kind } = read(index, lexicon, content, isOpen, name);
  if (terms.length === 0) return none;
  // A token may still carry its punctuation, or be two words with a hyphen.
  const correct = (tokens: string[]) =>
    tokens.map((token) => [...corrections].reduce((text, [wrong, right]) => text.replace(wrong, right), token));
  const asked = correct(typed).flatMap(wordsOf);
  const aliases = applyAliases(lexicon, terms, asked.map(normalWord));

  const telling = terms.filter((term) => term.required);
  const holdsAll = (at: number) => telling.every(({ strengths }) => strengths[at] > 0);
  const forget = (term: Term, weight: number) => Object.assign(term, { strengths: term.strengths.map(() => 0), weight });
  // "Hole" starts "Holevo", which answers no question about a black hole.
  if (terms.length > 1 && !index.some((_, at) => holdsAll(at)))
    for (const term of terms) if (term.stub) forget(term, UNKNOWN_WEIGHT);
  // "Richard Feynman" is Feynman on this site, and the other Richard is Jozsa.
  const [given, surname] = terms;
  const isPerson =
    terms.length === 2 &&
    ![...aliases.values()].some((alias) => alias.whole) &&
    surname.strengths.some((strength) => strength >= SAYS_IT) &&
    !given.strengths.some((strength) => strength >= NAMES_IT) &&
    terms.every((term) => /^\p{L}+$/u.test(term.typed) && isName(index, term));
  if (isPerson) forget(given, 0);
  const total = terms.reduce((sum, term) => sum + term.weight, 0);

  // How much of the query's weight each page holds.
  const coverage = index.map(
    (_, at) => terms.reduce((sum, { strengths, weight }) => (strengths[at] > 0 ? sum + weight : sum), 0) / total
  );
  const least = Math.max(MIN_COVERAGE, Math.max(...coverage) * NEAR_BEST);
  let pool = index.flatMap((_, at) => (coverage[at] >= least || aliases.get(at)?.bonus ? [at] : []));

  const phrases = { asked: asked.map(normalWord).join(" "), content: correct(content) };
  const phraseAt = (at: number) => phraseBonus(index[at], lexicon.forms[at], terms, phrases, aliases.get(at));
  const rare = telling.filter((term) => term.weight >= TELLING_WEIGHT);
  const isGrounded = (at: number) =>
    phraseAt(at) > 0 ||
    // "Quantum gravity": one page says "gravity" in passing.
    (telling.length === 1 && telling[0].strengths[at] >= SAYS_IT) ||
    (index[at].entry.type !== "problem" &&
      (telling.some(({ strengths }) => strengths[at] >= NAMES_IT) ||
        (rare.length > 1 && telling.every(({ strengths }) => strengths[at] >= SAYS_IT))));
  if (!isPerson && (terms.length > 1 || pool.length === 0) && !pool.some(isGrounded)) {
    const named = namedByPart(index, lexicon, terms, aliases);
    if (named.length === 0) return none;
    pool = [...new Set([...pool, ...named])].sort((a, b) => a - b);
  }
  const complete = pool.some(holdsAll);
  // What is left of a sentence may be the name of a page by chance: "does
  // looking at something change it" does not ask for Changes, nor "machine
  // learning" for Learn. Then the name has to have been typed as it is written.
  const isRest = !complete || content.length < typed.length;
  const isAside = (at: number) =>
    isRest &&
    index[at].entry.type === "page" &&
    !aliases.has(at) &&
    !contentOf(wordsOf(index[at].foldedTitle)).some((word) => asked.includes(word));

  const byType = new Map<SearchEntryType, RankedMatch[]>();
  for (const at of pool) {
    const { entry } = index[at];
    const form = lexicon.forms[at];

    const phrase = phraseAt(at);
    let quality = terms.reduce((sum, term) => sum + term.strengths[at] * term.weight, 0) / total;
    // The title of an exercise or of a news item says what happens in it. That
    // it opens with "Uncertainty" does not make it the page about uncertainty.
    quality += entry.type === "problem" || entry.type === "current" ? phrase * 0.3 : phrase;
    if (question && phrase === BONUS_TEXT_PHRASE && entry.type === "lesson") quality += BONUS_LESSON_SAYS;
    if (phrase === 0) quality += aliases.get(at)?.bonus ?? 0;
    const named = form.titleContent.filter((word) => terms.some((term) => wasTyped(term, word))).length;
    quality += (BONUS_PRECISION * named) / Math.max(1, form.titleContent.length);
    quality += BONUS_PER_LEVEL * (HARDEST_LEVEL - (entry.level ?? 0));
    quality += Math.min(BONUS_LINKED, 0.015 * Math.log2(1 + (entry.linkCount ?? 0)));

    if (isAside(at)) quality *= ASIDE;

    const askedByName =
      !isAside(at) &&
      (entry.type === "page" ? phrase >= BONUS_ALIAS : question !== null && form.title === ` ${phrases.asked} `);
    const matches = byType.get(entry.type) ?? [];
    matches.push({ entry, score: askedByName ? ASKED_BY_NAME : bandOf(quality), quality });
    byType.set(entry.type, matches);
  }

  // The sort is stable, and the index lists lessons in teaching order.
  const built = TYPE_ORDER.flatMap((type): RankedGroup[] => {
    const matches = byType.get(type)?.sort((a, b) => b.quality - a.quality);
    return matches ? [{ type, matches, bestScore: matches[0].score }] : [];
  });
  if (built.length === 0) return none;
  const groups = orderGroups(built, kind);

  const first = new Set(
    groups.slice(0, FIRST_GROUPS).flatMap((group) => group.matches.slice(0, FIRST_ROWS).map((match) => match.entry))
  );
  const firstAt = index.flatMap((candidate, at) => (first.has(candidate.entry) ? [at] : []));
  // Every page is about something quantum, whether it says so or not.
  const missing = complete
    ? []
    : terms
        .filter(({ normal, strengths }) => normal !== "quantum" && !firstAt.some((at) => strengths[at] > 0))
        .map((term) => term.typed);
  // "Work function" names one thing, though "work" alone says little.
  const [half, other] = typed;
  if (!question && content[0] === other && /^(work|way)$/.test(half) && !index.some((page) => page.foldedText.includes(`${half} ${other}`)))
    missing.push(half);

  const named = groups[0].bestScore === ASKED_BY_NAME;
  return {
    groups,
    interpretedAs: corrections.size > 0 ? correct(typed).join(" ") : question && !named ? question.join(" ") : null,
    how: missing.length > 0 || !complete ? "partial" : corrections.size > 0 ? "corrected" : "exact",
    missing,
  };
}
